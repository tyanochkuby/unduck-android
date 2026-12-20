package io.github.tyanochkuby.unduck

import com.margelo.nitro.app.searchhost.SearchHostModule
import com.margelo.nitroui.runtime.NitroActivity

/**
 * The search overlay. Apps can't replace the system's window animation for their task, so the overlay stays
 * transparent until it ends and then draws its own. Its other window behavior lives in the SearchHost module.
 */
class MainActivity : NitroActivity() {
  override fun onEnterAnimationComplete() {
    super.onEnterAnimationComplete()
    SearchHostModule.onEnterAnimationComplete()
  }
}
