package io.github.tyanochkuby.unduck

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

/**
 * The search bar widget. A tap arrives here as a broadcast rather than an activity launch, so the launcher
 * doesn't scale the overlay out of the widget itself. The overlay morphs out of the widget on its own, from the
 * bounds the launcher puts in the intent. The broadcast is a foreground one, so a cached process gets it right away.
 */
class SearchWidgetProvider : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, widgetIds: IntArray) {
    val tap = Intent(context, SearchWidgetProvider::class.java)
      .setAction(ACTION_OPEN)
      .addFlags(Intent.FLAG_RECEIVER_FOREGROUND)
    val pending = PendingIntent.getBroadcast(context, 0, tap, PendingIntent.FLAG_MUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    val views = RemoteViews(context.packageName, R.layout.search_widget)
    views.setOnClickPendingIntent(android.R.id.background, pending)
    manager.updateAppWidget(widgetIds, views)
  }

  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action != ACTION_OPEN) return super.onReceive(context, intent)
    val open = Intent(context, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    open.sourceBounds = intent.sourceBounds
    context.startActivity(open)
  }

  private companion object {
    const val ACTION_OPEN = "io.github.tyanochkuby.unduck.OPEN_SEARCH"
  }
}
