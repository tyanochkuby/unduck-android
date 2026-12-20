package com.margelo.nitro.app.searchhost

import com.margelo.nitro.core.Callback

class HybridSearchHost : HybridSearchHostSpec() {
  override val hasWidget: Boolean
    get() = SearchHostModule.hasWidget()

  override fun pinWidget(): Boolean = SearchHostModule.pinWidget()

  override fun getPalette(dark: Boolean): Palette = SearchHostModule.palette(dark)

  override fun setOnShown(listener: Callback<() -> Unit>?) {
    SearchHostModule.onShown = listener
  }

  companion object : HybridSearchHostSpec.Companion {
    override fun constructor() = HybridSearchHost()
  }
}
