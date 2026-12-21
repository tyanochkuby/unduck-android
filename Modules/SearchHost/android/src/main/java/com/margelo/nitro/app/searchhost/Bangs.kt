package com.margelo.nitro.app.searchhost

import android.content.Context
import android.net.Uri
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.atomic.AtomicBoolean
import kotlin.concurrent.thread

/**
 * Resolves searches on the device the way unduck.link does, so the browser opens the destination directly instead
 * of loading unduck.link first. Uses UnDuck's own bang table, cached in the app's files and revalidated by ETag at
 * most once a day. Until the first download finishes, searches go through unduck.link.
 */
object Bangs {
  private const val SOURCE = "https://unduck.link/bangs.txt"
  private const val DEFAULT_TRIGGER = "g"
  private const val REFRESH_INTERVAL_MS = 24 * 60 * 60 * 1000L

  /** The first `!bang` that is a separate word, as in UnDuck's resolve.ts. */
  private val bang = Regex("""(?:^|\s)!(\S+)""")
  private val refreshing = AtomicBoolean(false)
  @Volatile private var table: String? = null

  /** The URL that a search for [query] opens: the bang's destination, or a search with the default bang. */
  fun url(context: Context, query: String): String =
    load(context)?.let { resolve(it, query) }
      ?: Uri.parse("https://unduck.link").buildUpon().appendQueryParameter("q", query).build().toString()

  /** Loads the cached table into memory and downloads a newer one in the background, at most once a day. */
  fun refresh(context: Context) {
    if (!refreshing.compareAndSet(false, true)) return
    val app = context.applicationContext
    thread(name = "bangs") {
      runCatching {
        val cached = load(app) != null
        val prefs = app.getSharedPreferences("bangs", Context.MODE_PRIVATE)
        val now = System.currentTimeMillis()
        if (cached && now - prefs.getLong("checkedAt", 0) < REFRESH_INTERVAL_MS) return@runCatching
        val connection = URL(SOURCE).openConnection() as HttpURLConnection
        if (cached) prefs.getString("etag", null)?.let { connection.setRequestProperty("If-None-Match", it) }
        when (connection.responseCode) {
          HttpURLConnection.HTTP_OK -> {
            val text = connection.inputStream.bufferedReader().use { it.readText() }
            if (!text.startsWith('\n')) return@runCatching
            val temp = File(app.filesDir, "bangs.txt.tmp").apply { writeText(text) }
            temp.renameTo(file(app))
            table = text
            prefs.edit().putString("etag", connection.getHeaderField("ETag")).apply()
          }
          HttpURLConnection.HTTP_NOT_MODIFIED -> Unit
          else -> return@runCatching
        }
        prefs.edit().putLong("checkedAt", now).apply()
      }
      refreshing.set(false)
    }
  }

  private fun file(context: Context) = File(context.filesDir, "bangs.txt")

  private fun load(context: Context): String? =
    table ?: file(context).takeIf { it.exists() }?.readText()?.also { table = it }

  private fun resolve(table: String, query: String): String? {
    val match = bang.find(query)
    val found = match?.let { find(table, it.groupValues[1].lowercase()) }
    // An unknown bang stays in the query: `css !important` is a search for both words.
    val terms = if (found != null) query.removeRange(match.range).trim() else query
    val target = found ?: find(table, DEFAULT_TRIGGER) ?: return null
    // `!gh` alone opens github.com, not an empty search.
    if (terms.isEmpty()) return "https://${target.domain}"
    // Keep `/` readable for formats like `!ghr t3dotgg/unduck`.
    return target.url.replace("{{{s}}}", Uri.encode(terms).replace("%2F", "/"))
  }

  private class Target(val domain: String, val url: String)

  /** Finds a bang in a table of `trigger\tdomain\turl` lines, with a newline before the first line. */
  private fun find(table: String, trigger: String): Target? {
    val start = table.indexOf("\n$trigger\t")
    if (start == -1) return null
    val end = table.indexOf('\n', start + 1).takeIf { it != -1 } ?: table.length
    val fields = table.substring(start + 1, end).split('\t')
    return if (fields.size >= 3) Target(fields[1], fields[2]) else null
  }
}
