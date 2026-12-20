package com.margelo.nitro.app.searchhost

import com.margelo.nitro.core.Callback

class HybridSearchHost : HybridSearchHostSpec() {
  override fun getPalette(dark: Boolean): Palette = SearchHostModule.palette(dark)

  override val launchBounds: Bounds?
    get() = SearchHostModule.launchBounds()

  override val isVisible: Boolean
    get() = SearchHostModule.isVisible

  override fun setOnVisibilityChanged(listener: Callback<(Boolean) -> Unit>?) {
    SearchHostModule.onVisibilityChanged = listener
  }

  override fun setOnBack(listener: Callback<() -> Unit>?) {
    SearchHostModule.onBack = listener
  }

  override fun hide() = SearchHostModule.hide()

  override fun animateBackdrop(visible: Boolean, duration: Double) = SearchHostModule.animateBackdrop(visible, duration)

  override val hasWidget: Boolean
    get() = SearchHostModule.hasWidget()

  override fun pinWidget(): Boolean = SearchHostModule.pinWidget()

  companion object : HybridSearchHostSpec.Companion {
    override fun constructor() = HybridSearchHost()
  }
}
