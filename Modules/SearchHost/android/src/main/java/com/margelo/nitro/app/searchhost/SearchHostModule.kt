package com.margelo.nitro.app.searchhost

import android.animation.ValueAnimator
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.graphics.Rect
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.view.WindowManager
import androidx.activity.OnBackPressedCallback
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.invoke
import com.margelo.nitroui.runtime.NitroActivity
import com.margelo.nitroui.runtime.NitroActivityInitializer
import java.lang.ref.WeakReference

/**
 * Runs the search screen as a translucent overlay on the home screen, so the screen can morph out of the
 * tapped widget, whose bounds the launcher puts in the intent. The host activity turns off the system window transitions.
 */
object SearchHostModule : NitroActivityInitializer {
  private const val MAX_BLUR = 48
  // Longer than the system's 300 ms window animation, for the starts that don't report its end.
  private const val ENTER_TIMEOUT_MS = 450L
  private lateinit var context: Context
  private var activity = WeakReference<NitroActivity>(null)
  private var launchRect: Rect? = null
  private var blur: ValueAnimator? = null
  private val handler = Handler(Looper.getMainLooper())
  private val enter = Runnable { onEnterAnimationComplete() }
  internal var isVisible = false
    private set
  internal var onVisibilityChanged: Callback<(Boolean) -> Unit>? = null
  internal var onBack: Callback<() -> Unit>? = null

  override fun onCreate(activity: NitroActivity) {
    context = activity.applicationContext
    this.activity = WeakReference(activity)
    launchRect = activity.intent?.sourceBounds
    activity.addOnNewIntentListener { intent -> launchRect = intent.sourceBounds }
    activity.lifecycle.addObserver(
      LifecycleEventObserver { _, event ->
        when (event) {
          Lifecycle.Event.ON_RESUME -> handler.postDelayed(enter, ENTER_TIMEOUT_MS)
          Lifecycle.Event.ON_STOP -> {
            handler.removeCallbacks(enter)
            isVisible = false
            onVisibilityChanged?.invoke(false)
          }
          else -> Unit
        }
      }
    )
    activity.onBackPressedDispatcher.addCallback(
      activity,
      object : OnBackPressedCallback(true) {
        override fun handleOnBackPressed() {
          val listener = onBack
          if (listener == null) hide() else listener()
        }
      }
    )
  }

  /** Call from the host activity's `onEnterAnimationComplete`. */
  fun onEnterAnimationComplete() {
    handler.removeCallbacks(enter)
    if (isVisible) return
    isVisible = true
    onVisibilityChanged?.invoke(true)
  }

  internal fun launchBounds(): Bounds? {
    val rect = launchRect ?: return null
    val density = context.resources.displayMetrics.density.toDouble()
    return Bounds(rect.left / density, rect.top / density, rect.width() / density, rect.height() / density)
  }

  internal fun hide() {
    val activity = activity.get() ?: return
    activity.moveTaskToBack(true)
  }

  internal fun animateBackdrop(visible: Boolean, duration: Double) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return
    val activity = activity.get() ?: return
    if (!activity.windowManager.isCrossWindowBlurEnabled) return
    val window = activity.window
    window.addFlags(WindowManager.LayoutParams.FLAG_BLUR_BEHIND)
    blur?.cancel()
    blur = ValueAnimator.ofInt(window.attributes.blurBehindRadius, if (visible) MAX_BLUR else 0).apply {
      this.duration = (duration * 1000).toLong()
      addUpdateListener { animator ->
        window.attributes = window.attributes.apply { blurBehindRadius = animator.animatedValue as Int }
      }
      start()
    }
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
