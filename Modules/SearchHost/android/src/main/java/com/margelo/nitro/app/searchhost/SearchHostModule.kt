package com.margelo.nitro.app.searchhost

import android.app.role.RoleManager
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.os.Build
import android.widget.EditText
import androidx.activity.OnBackPressedCallback
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.invoke
import com.margelo.nitroui.runtime.NitroActivity
import com.margelo.nitroui.runtime.NitroActivityInitializer
import java.lang.ref.WeakReference

/**
 * Runs the search screen as an opaque window that the launcher opens out of the tapped widget and shrinks back
 * into it on Back or the home gesture. Its recents snapshot is off, so a reopened screen never starts from a stale
 * query: the launcher grows the widget into the fresh first frame instead.
 */
object SearchHostModule : NitroActivityInitializer {
  private const val SEARCH_ENGINE_ROLE = "android.app.role.SEARCH_ENGINE"
  internal lateinit var context: Context
    private set
  private var activity = WeakReference<NitroActivity>(null)
  internal var isVisible = false
    private set
  internal var onVisibilityChanged: Callback<(Boolean) -> Unit>? = null

  private var onBack: Callback<() -> Unit>? = null
  /** Enabled only while the app has somewhere to go back to, so that otherwise the system plays its own Back animation. */
  private val backCallback = object : OnBackPressedCallback(false) {
    override fun handleOnBackPressed() {
      onBack?.invoke()
    }
  }

  internal fun replaceFocusedText(text: String) {
    val input = activity.get()?.currentFocus as? EditText ?: return
    input.clearComposingText()
    input.setText(text)
    input.setSelection(input.length())
  }

  internal fun setOnBack(listener: Callback<() -> Unit>?) {
    onBack = listener
    backCallback.isEnabled = listener != null
  }

  /**
   * Set by the app to make itself the default search engine app. It lives in the app because it needs Shizuku,
   * and this module can't depend on libraries.
   */
  var requestSearchEngineRole: ((onResult: (DefaultSearchEngineResult) -> Unit) -> Unit)? = null

  override fun onCreate(activity: NitroActivity) {
    context = activity.applicationContext
    this.activity = WeakReference(activity)
    Bangs.refresh(context, buildIndex = true)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) activity.setRecentsScreenshotEnabled(false)
    activity.onBackPressedDispatcher.addCallback(activity, backCallback)
    activity.lifecycle.addObserver(
      LifecycleEventObserver { _, event ->
        val visible = when (event) {
          Lifecycle.Event.ON_START -> true
          Lifecycle.Event.ON_STOP -> false
          else -> return@LifecycleEventObserver
        }
        isVisible = visible
        onVisibilityChanged?.invoke(visible)
      }
    )
  }

  private val roles get() = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) context.getSystemService(RoleManager::class.java) else null

  internal fun canBecomeDefaultSearchEngine(): Boolean {
    val roles = roles ?: return false
    return requestSearchEngineRole != null && roles.isRoleAvailable(SEARCH_ENGINE_ROLE) && !roles.isRoleHeld(SEARCH_ENGINE_ROLE)
  }

  internal fun makeDefaultSearchEngine(onResult: (DefaultSearchEngineResult) -> Unit) {
    val request = requestSearchEngineRole ?: return onResult(DefaultSearchEngineResult.FAILED)
    request(onResult)
  }

  private val widgets get() = AppWidgetManager.getInstance(context)

  /** The app's own widget provider, declared in its manifest. */
  private fun provider(): ComponentName? = widgets.getInstalledProvidersForPackage(context.packageName, null).firstOrNull()?.provider

  internal fun hasWidget(): Boolean = provider()?.let { widgets.getAppWidgetIds(it).isNotEmpty() } ?: false

  internal fun pinWidget(): Boolean {
    val provider = provider() ?: return false
    if (!widgets.isRequestPinAppWidgetSupported) return false
    return widgets.requestPinAppWidget(provider, null, null)
  }

  internal fun palette(dark: Boolean): Palette {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return if (dark) fallbackDark else fallbackLight
    fun color(id: Int) = rgba(context.getColor(id))
    val logoBackground = color(android.R.color.system_accent1_200)
    val logoGlyph = color(android.R.color.system_accent1_900)
    return if (dark) Palette(
      surface = color(android.R.color.system_neutral1_900),
      surfaceContainer = color(android.R.color.system_neutral2_800),
      onSurface = color(android.R.color.system_neutral1_100),
      onSurfaceVariant = color(android.R.color.system_neutral2_200),
      primary = color(android.R.color.system_accent1_200),
      primaryContainer = color(android.R.color.system_accent1_700),
      onPrimaryContainer = color(android.R.color.system_accent1_100),
      logoBackground = logoBackground,
      logoGlyph = logoGlyph,
    ) else Palette(
      surface = color(android.R.color.system_neutral1_10),
      surfaceContainer = color(android.R.color.system_neutral2_100),
      onSurface = color(android.R.color.system_neutral1_900),
      onSurfaceVariant = color(android.R.color.system_neutral2_700),
      primary = color(android.R.color.system_accent1_600),
      primaryContainer = color(android.R.color.system_accent1_100),
      onPrimaryContainer = color(android.R.color.system_accent1_900),
      logoBackground = logoBackground,
      logoGlyph = logoGlyph,
    )
  }

  /** Android's 0xAARRGGBB to NitroUI's 0xRRGGBBAA. */
  private fun rgba(argb: Long): Double = (((argb shl 8) or (argb ushr 24 and 0xff)) and 0xffffffffL).toDouble()
  private fun rgba(argb: Int): Double = rgba(argb.toLong() and 0xffffffffL)

  private val fallbackLight = Palette(
    rgba(0xfffbfaf8), rgba(0xffefedea), rgba(0xff1c1b1a), rgba(0xff4a4744),
    rgba(0xff8a5a00), rgba(0xffffddb0), rgba(0xff2c1800), rgba(0xfff6b73c), rgba(0xff2b2118),
  )
  private val fallbackDark = Palette(
    rgba(0xff141312), rgba(0xff2b2927), rgba(0xffe6e2df), rgba(0xffcbc6c1),
    rgba(0xffffb950), rgba(0xff684300), rgba(0xffffddb0), rgba(0xfff6b73c), rgba(0xff2b2118),
  )
}
