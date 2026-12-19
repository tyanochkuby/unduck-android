package io.github.tyanochkuby.unduck

import android.app.Activity
import android.app.SearchManager
import android.content.Intent
import android.net.Uri
import android.os.Bundle

/**
 * Receives searches from the system (web search, text selection, share sheet) and opens them on
 * UnDuck in the default browser without starting the JavaScript runtime. An empty query opens the
 * search screen instead.
 */
class SearchActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    val query = intent.searchQuery()?.trim()
    val next =
      if (query.isNullOrEmpty()) Intent(this, MainActivity::class.java)
      else Intent(Intent.ACTION_VIEW, unduckUri(query))
    startActivity(next.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    finish()
  }
}

private fun Intent.searchQuery(): String? =
  when (action) {
    Intent.ACTION_WEB_SEARCH -> getStringExtra(SearchManager.QUERY)
    Intent.ACTION_PROCESS_TEXT -> getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)?.toString()
    Intent.ACTION_SEND -> getStringExtra(Intent.EXTRA_TEXT)
    else -> null
  }

/** Keep in sync with `unduckUrl` in src/unduck.ts. */
private fun unduckUri(query: String): Uri =
  Uri.parse("https://unduck.link").buildUpon().appendQueryParameter("q", query).build()
