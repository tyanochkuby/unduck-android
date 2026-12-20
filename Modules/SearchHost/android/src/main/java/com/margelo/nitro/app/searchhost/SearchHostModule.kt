package com.margelo.nitro.app.searchhost

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.os.Build
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import com.margelo.nitro.core.Callback
import com.margelo.nitro.core.invoke
import com.margelo.nitroui.runtime.NitroActivity
import com.margelo.nitroui.runtime.NitroActivityInitializer

/** Keeps the application context and reports each time the search screen resumes. */
object SearchHostModule : NitroActivityInitializer {
  private lateinit var context: Context
  internal var onShown: Callback<() -> Unit>? = null

  override fun onCreate(activity: NitroActivity) {
    context = activity.applicationContext
    activity.lifecycle.addObserver(
      LifecycleEventObserver { _, event -> if (event == Lifecycle.Event.ON_RESUME) onShown?.invoke() }
    )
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
    return if (dark) Palette(
      surface = color(android.R.color.system_neutral1_900),
      surfaceContainer = color(android.R.color.system_neutral2_800),
      onSurface = color(android.R.color.system_neutral1_100),
      onSurfaceVariant = color(android.R.color.system_neutral2_200),
      primary = color(android.R.color.system_accent1_200),
      primaryContainer = color(android.R.color.system_accent1_700),
      onPrimaryContainer = color(android.R.color.system_accent1_100),
      outline = color(android.R.color.system_neutral2_400),
    ) else Palette(
      surface = color(android.R.color.system_neutral1_10),
      surfaceContainer = color(android.R.color.system_neutral2_100),
      onSurface = color(android.R.color.system_neutral1_900),
      onSurfaceVariant = color(android.R.color.system_neutral2_700),
      primary = color(android.R.color.system_accent1_600),
      primaryContainer = color(android.R.color.system_accent1_100),
      onPrimaryContainer = color(android.R.color.system_accent1_900),
      outline = color(android.R.color.system_neutral2_500),
    )
  }

  /** Android's 0xAARRGGBB to NitroUI's 0xRRGGBBAA. */
  private fun rgba(argb: Int): Double = (((argb.toLong() shl 8) or (argb.toLong() ushr 24 and 0xff)) and 0xffffffffL).toDouble()

  private val fallbackLight = Palette(
    rgba(0xfffbfaf8.toInt()), rgba(0xffe8e6e3.toInt()), rgba(0xff1c1b1a.toInt()), rgba(0xff4a4744.toInt()),
    rgba(0xff8a5a00.toInt()), rgba(0xffffddb0.toInt()), rgba(0xff2c1800.toInt()), rgba(0xff7c7672.toInt()),
  )
  private val fallbackDark = Palette(
    rgba(0xff141312.toInt()), rgba(0xff2b2927.toInt()), rgba(0xffe6e2df.toInt()), rgba(0xffcbc6c1.toInt()),
    rgba(0xffffb950.toInt()), rgba(0xff684300.toInt()), rgba(0xffffddb0.toInt()), rgba(0xff958f8a.toInt()),
  )
}
