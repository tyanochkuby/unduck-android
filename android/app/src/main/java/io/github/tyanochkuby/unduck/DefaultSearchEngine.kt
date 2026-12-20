package io.github.tyanochkuby.unduck

import android.content.Context
import android.content.pm.PackageManager
import android.os.Handler
import android.os.Looper
import com.margelo.nitro.app.searchhost.DefaultSearchEngineResult
import rikka.shizuku.Shizuku
import rikka.shizuku.ShizukuRemoteProcess
import kotlin.concurrent.thread

/**
 * Makes UnDuck the default search engine app through Shizuku, which runs commands with adb's shell permissions.
 * Android lists only the apps Google allowlists for that role, but it merges in a local allowlist the shell can
 * edit, so the shell adds UnDuck there and then assigns the role. Call `request` on the main thread.
 */
object DefaultSearchEngine {
  private const val REQUEST_CODE = 0x5e4c
  // The allowlist id and role that SearchEngineRoleBehavior in the permission controller checks.
  private const val ALLOWLIST_ID = "7"
  private const val ROLE = "android.app.role.SEARCH_ENGINE"

  // Shizuku 13 made newProcess private in favor of user services; it still works for one-shot commands.
  private val newProcess by lazy {
    Shizuku::class.java
      .getDeclaredMethod("newProcess", Array<String>::class.java, Array<String>::class.java, String::class.java)
      .apply { isAccessible = true }
  }
  private val main = Handler(Looper.getMainLooper())

  fun request(context: Context, onResult: (DefaultSearchEngineResult) -> Unit) {
    if (!Shizuku.pingBinder()) return onResult(DefaultSearchEngineResult.SHIZUKUNOTRUNNING)
    if (Shizuku.checkSelfPermission() == PackageManager.PERMISSION_GRANTED) return assign(context.packageName, onResult)
    Shizuku.addRequestPermissionResultListener(object : Shizuku.OnRequestPermissionResultListener {
      override fun onRequestPermissionResult(requestCode: Int, grantResult: Int) {
        if (requestCode != REQUEST_CODE) return
        Shizuku.removeRequestPermissionResultListener(this)
        if (grantResult == PackageManager.PERMISSION_GRANTED) assign(context.packageName, onResult)
        else onResult(DefaultSearchEngineResult.DENIED)
      }
    })
    Shizuku.requestPermission(REQUEST_CODE)
  }

  private fun assign(packageName: String, onResult: (DefaultSearchEngineResult) -> Unit) {
    thread {
      val done = runCatching {
        shell("cmd", "allowlist", "add-packages-with-metadata", ALLOWLIST_ID, packageName, "unduck:boolean:true") &&
          shell("cmd", "role", "add-role-holder", ROLE, packageName)
      }.getOrDefault(false)
      main.post { onResult(if (done) DefaultSearchEngineResult.DONE else DefaultSearchEngineResult.FAILED) }
    }
  }

  private fun shell(vararg command: String): Boolean {
    val process = newProcess.invoke(null, command, null, null) as ShizukuRemoteProcess
    return process.waitFor() == 0
  }
}
