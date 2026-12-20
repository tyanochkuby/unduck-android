package io.github.tyanochkuby.unduck

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

/**
 * The search bar widget. Declared with the `searchbox` category, so the launcher shows it in place of its
 * own search bar while UnDuck holds the Default search engine app role. Tapping it opens the search screen,
 * and the launcher animates the bar into the app because the root view is `@android:id/background`.
 */
class SearchWidgetProvider : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, widgetIds: IntArray) {
    val open = Intent(context, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    val pending = PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    val views = RemoteViews(context.packageName, R.layout.search_widget)
    views.setOnClickPendingIntent(android.R.id.background, pending)
    manager.updateAppWidget(widgetIds, views)
  }
}
