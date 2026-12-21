package com.margelo.nitro.app.searchhost

import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.invoke

class HybridSearchHost : HybridSearchHostSpec() {
  override fun getPalette(dark: Boolean): Palette = SearchHostModule.palette(dark)

  override fun searchUrl(query: String): String = SearchHostModule.searchUrl(query)

  override val isVisible: Boolean
    get() = SearchHostModule.isVisible

  override fun setOnVisibilityChanged(listener: Callback<(Boolean) -> Unit>?) {
    SearchHostModule.onVisibilityChanged = listener
  }

  override val hasWidget: Boolean
    get() = SearchHostModule.hasWidget()

  override fun pinWidget(): Boolean = SearchHostModule.pinWidget()

  override val canBecomeDefaultSearchEngine: Boolean
    get() = SearchHostModule.canBecomeDefaultSearchEngine()

  override fun makeDefaultSearchEngine(onResult: Callback<(DefaultSearchEngineResult) -> Unit>) =
    SearchHostModule.makeDefaultSearchEngine { result -> onResult(result) }

  companion object : HybridSearchHostSpec.Companion {
    override fun constructor() = HybridSearchHost()
  }
}
