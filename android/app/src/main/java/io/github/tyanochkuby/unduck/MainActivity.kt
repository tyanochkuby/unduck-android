package io.github.tyanochkuby.unduck

import android.os.Bundle
import androidx.activity.OnBackPressedCallback
import com.margelo.nitroui.runtime.NitroActivity

class MainActivity : NitroActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    // Back hides the screen instead of finishing it, so the JS runtime stays warm and the next search opens instantly.
    onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
      override fun handleOnBackPressed() {
        moveTaskToBack(true)
      }
    })
  }
}
