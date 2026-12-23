package com.margelo.nitro.app.searchhost

import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.invoke

class HybridSearchHost : HybridSearchHostSpec() {
  override fun getPalette(dark: Boolean): Palette = SearchHostModule.palette(dark)

  override fun resolveSearch(query: String): String = Bangs.open(SearchHostModule.context, query)

  override fun suggestBangs(text: String, limit: Double): Array<Bang> =
    Bangs.suggest(SearchHostModule.context, text, limit.toInt()).toTypedArray()

  override fun findBang(trigger: String): Bang? = Bangs.find(SearchHostModule.context, trigger)

  override var defaultTrigger: String
    get() = Bangs.defaultTrigger(SearchHostModule.context)
    set(value) = Bangs.setDefaultTrigger(SearchHostModule.context, value)

  override val customBangs: Array<Bang>
    get() = Bangs.custom(SearchHostModule.context).toTypedArray()

  override fun saveCustomBang(bang: Bang) = Bangs.saveCustom(SearchHostModule.context, bang)

  override fun removeCustomBang(trigger: String) = Bangs.removeCustom(SearchHostModule.context, trigger)

  override fun replaceFocusedText(text: String) = SearchHostModule.replaceFocusedText(text)

  override fun setOnBack(listener: Callback<() -> Unit>?) = SearchHostModule.setOnBack(listener)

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
