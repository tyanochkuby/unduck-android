package io.github.tyanochkuby.unduck

import android.app.Activity
import android.app.SearchManager
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import com.margelo.nitro.app.searchhost.Bangs

/**
 * Receives searches from the system (web search, text selection, share sheet) and opens their bang's
 * destination in the default browser without starting the JavaScript runtime. An empty query opens the
 * search screen instead.
 */
class SearchActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    val query = intent.searchQuery()?.trim()
    val next =
      if (query.isNullOrEmpty()) Intent(this, MainActivity::class.java)
      else Intent(Intent.ACTION_VIEW, Uri.parse(Bangs.open(this, query)))
    startActivity(next.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    Bangs.refresh(this)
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
