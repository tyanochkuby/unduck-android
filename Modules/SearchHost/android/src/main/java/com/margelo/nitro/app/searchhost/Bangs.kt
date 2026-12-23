package com.margelo.nitro.app.searchhost

import android.content.Context
import android.net.Uri
import androidx.core.content.edit
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.concurrent.thread
import org.json.JSONArray
import org.json.JSONObject

/**
 * Resolves searches on the device the way unduck.link does, so the browser opens the destination directly instead
 * of loading unduck.link first. Uses UnDuck's own bang table, cached in the app's files and revalidated by ETag at
 * most once a day, plus the user's custom bangs. Until the first download finishes, searches whose bang isn't
 * known yet go through unduck.link.
 */
object Bangs {
  private const val SOURCE = "https://unduck.link/bangs.txt"
  private const val FALLBACK_TRIGGER = "g"
  private const val REFRESH_INTERVAL_MS = 24 * 60 * 60 * 1000L

  /** The first `!bang` that is a separate word, as in UnDuck's resolve.ts. */
  private val word = Regex("""(?:^|\s)!(\S+)""")
  private val refreshing = AtomicBoolean(false)
  @Volatile private var table: String? = null
  /** Every bang in [table] with its name, by trigger and in order of popularity. */
  @Volatile private var index: Map<String, Bang>? = null

  /** Returns the URL that a search for [query] opens, and counts its bang as used. */
  fun open(context: Context, query: String): String {
    val table = load(context)
    val match = word.find(query)
    val bang = match?.let { find(context, it.groupValues[1]) }
    if (bang != null) countUse(context, bang.trigger)
    val isUnresolved = match != null && bang == null && table == null
    // An unknown bang stays in the query: `css !important` is a search for both words.
    val terms = if (bang != null) query.removeRange(match.range).trim() else query
    val target = bang ?: find(context, defaultTrigger(context)) ?: find(context, FALLBACK_TRIGGER)
    if (isUnresolved || target == null) {
      return Uri.parse("https://unduck.link").buildUpon().appendQueryParameter("q", query).build().toString()
    }
    // `!gh` alone opens github.com, not an empty search.
    if (terms.isEmpty()) return "https://${target.domain}"
    // Keep `/` readable for formats like `!ghr t3dotgg/unduck`.
    return target.url.replace("{{{s}}}", Uri.encode(terms).replace("%2F", "/"))
  }

  /** Bangs matching [text], best first: the exact trigger, then the most used, then by kind of match and popularity. */
  fun suggest(context: Context, text: String, limit: Int): List<Bang> {
    val query = text.lowercase()
    val uses = uses(context)
    val custom = custom(context)
    val customTriggers = custom.mapTo(HashSet()) { it.trigger }
    return (custom.asSequence() + index(context).values.asSequence().filter { it.trigger !in customTriggers })
      .mapNotNull { bang -> rank(bang, query)?.let { bang to it } }
      .sortedWith(compareBy({ it.second != 0 }, { -uses.optInt(it.first.trigger) }, { it.second }))
      .map { it.first }
      // Many sites have several triggers for the same search, like `!gm` and `!gmaps`.
      .distinctBy { if (it.kind == BangKind.BUILTIN) it.name.lowercase() else "!${it.trigger}" }
      .take(limit)
      .toList()
  }

  fun find(context: Context, trigger: String): Bang? {
    val key = trigger.lowercase()
    return custom(context).firstOrNull { it.trigger == key } ?: findBuiltIn(context, key)
  }

  private fun findBuiltIn(context: Context, trigger: String): Bang? {
    index?.let { return it[trigger] }
    val table = load(context) ?: return null
    val start = table.indexOf("\n$trigger\t")
    if (start == -1) return null
    val end = table.indexOf('\n', start + 1).takeIf { it != -1 } ?: table.length
    return parse(table.substring(start + 1, end), null)
  }

  fun defaultTrigger(context: Context): String = prefs(context).getString("default", null) ?: FALLBACK_TRIGGER

  fun setDefaultTrigger(context: Context, trigger: String) = prefs(context).edit { putString("default", trigger) }

  fun custom(context: Context): List<Bang> {
    val saved = JSONArray(prefs(context).getString("custom", "[]"))
    return List(saved.length()) { i ->
      saved.getJSONObject(i).run {
        val trigger = getString("trigger")
        val kind = if (findBuiltIn(context, trigger) == null) BangKind.CUSTOM else BangKind.EDITED
        Bang(trigger, getString("name"), getString("domain"), getString("url"), kind)
      }
    }
  }

  /** Saving a built-in bang unchanged leaves it built-in. */
  fun saveCustom(context: Context, bang: Bang) {
    val others = custom(context).filter { it.trigger != bang.trigger }
    val isUnchanged = findBuiltIn(context, bang.trigger)?.let { it.name == bang.name && it.url == bang.url } ?: false
    storeCustom(context, if (isUnchanged) others else listOf(bang) + others)
  }

  fun removeCustom(context: Context, trigger: String) =
    storeCustom(context, custom(context).filter { it.trigger != trigger })

  /** Loads the cached table into memory and downloads a newer one in the background, at most once a day. */
  fun refresh(context: Context, buildIndex: Boolean = false) {
    if (!refreshing.compareAndSet(false, true)) return
    val app = context.applicationContext
    thread(name = "bangs") {
      runCatching { download(app) }
      if (buildIndex) runCatching { index(app) }
      refreshing.set(false)
    }
  }

  private fun download(context: Context) {
    val cached = load(context) != null
    val prefs = prefs(context)
    val now = System.currentTimeMillis()
    if (cached && now - prefs.getLong("checkedAt", 0) < REFRESH_INTERVAL_MS) return
    val connection = URL(SOURCE).openConnection() as HttpURLConnection
    if (cached) prefs.getString("etag", null)?.let { connection.setRequestProperty("If-None-Match", it) }
    when (connection.responseCode) {
      HttpURLConnection.HTTP_OK -> {
        val text = connection.inputStream.bufferedReader().use { it.readText() }
        if (!text.startsWith('\n')) return
        val temp = File(context.filesDir, "bangs.txt.tmp").apply { writeText(text) }
        temp.renameTo(file(context))
        table = text
        index = null
        prefs.edit { putString("etag", connection.getHeaderField("ETag")) }
      }
      HttpURLConnection.HTTP_NOT_MODIFIED -> Unit
      else -> return
    }
    prefs.edit { putLong("checkedAt", now) }
  }

  private fun prefs(context: Context) = context.getSharedPreferences("bangs", Context.MODE_PRIVATE)

  private fun file(context: Context) = File(context.filesDir, "bangs.txt")

  private fun load(context: Context): String? =
    table ?: file(context).takeIf { it.exists() }?.readText()?.also { table = it }

  /** UnDuck's table has no names, so they come from an asset made by scripts/sync-bang-names.mjs. */
  @Synchronized
  private fun index(context: Context): Map<String, Bang> {
    index?.let { return it }
    val table = load(context) ?: return emptyMap()
    val names = context.assets.open("bang-names.txt").bufferedReader().useLines { lines ->
      lines.associate { it.substringBefore('\t') to it.substringAfter('\t') }
    }
    return table.lineSequence().mapNotNull { parse(it, names[it.substringBefore('\t')]) }.associateBy { it.trigger }.also { index = it }
  }

  /** Reads a `trigger\tdomain\turl` line. */
  private fun parse(line: String, name: String?): Bang? {
    val fields = line.split('\t')
    if (fields.size < 3) return null
    val site = fields[1].removePrefix("www.")
    return Bang(fields[0], name ?: site, fields[1], fields[2], BangKind.BUILTIN)
  }

  /** How well [bang] matches, 0 being the exact trigger, or null when it doesn't. */
  private fun rank(bang: Bang, query: String): Int? = when {
    bang.trigger == query -> 0
    query.length > 2 && bang.name.startsWith(query, ignoreCase = true) && isMainSearch(bang) -> 1
    bang.trigger.startsWith(query) || query.length > 1 && bang.name.startsWith(query, ignoreCase = true) -> 2
    query.length > 1 && bang.name.contains(" $query", ignoreCase = true) -> 3
    query.length > 2 && bang.domain.contains(query) -> 4
    else -> null
  }

  /** Whether [bang] searches the whole site, like DuckDuckGo and unlike DuckDuckGo Images. */
  private fun isMainSearch(bang: Bang) = bang.domain.split('.').any { it.equals(bang.name, ignoreCase = true) }

  private fun uses(context: Context) = JSONObject(prefs(context).getString("uses", "{}")!!)

  private fun countUse(context: Context, trigger: String) {
    val uses = uses(context)
    prefs(context).edit { putString("uses", uses.put(trigger, uses.optInt(trigger) + 1).toString()) }
  }

  private fun storeCustom(context: Context, bangs: List<Bang>) {
    val saved = JSONArray(bangs.map { JSONObject(mapOf("trigger" to it.trigger, "name" to it.name, "domain" to it.domain, "url" to it.url)) })
    prefs(context).edit { putString("custom", saved.toString()) }
  }
}
