package io.github.tyanochkuby.unduck

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

/**
 * The search bar widget. A tap opens the search screen straight from the launcher, so the launcher grows the
 * widget into the screen and, on Back or the home gesture, shrinks the screen back into the widget.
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
