package io.github.tyanochkuby.unduck

import android.os.Bundle
import com.margelo.nitro.app.searchhost.SearchHostModule
import com.margelo.nitroui.runtime.NitroActivity

/** The search screen. Its window behavior lives in the SearchHost module; the app only adds what needs Shizuku. */
class MainActivity : NitroActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    SearchHostModule.requestSearchEngineRole = { onResult -> DefaultSearchEngine.request(this, onResult) }
    super.onCreate(savedInstanceState)
  }
}
