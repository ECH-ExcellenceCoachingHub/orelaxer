package rw.orelaxer.orelaxer_customer

import android.app.NotificationChannel
import android.app.NotificationManager
import android.os.Build
import android.os.Bundle
import io.flutter.embedding.android.FlutterActivity

class MainActivity : FlutterActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        createNotificationChannels()
    }

    /** The channels the API sends to. Creating one that exists only updates its name. */
    private fun createNotificationChannels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val manager = getSystemService(NotificationManager::class.java) ?: return
        manager.createNotificationChannel(
            NotificationChannel("orders", getString(R.string.channel_orders_name), NotificationManager.IMPORTANCE_HIGH).apply {
                description = getString(R.string.channel_orders_description)
            },
        )
        manager.createNotificationChannel(
            NotificationChannel("new_products", getString(R.string.channel_new_products_name), NotificationManager.IMPORTANCE_DEFAULT).apply {
                description = getString(R.string.channel_new_products_description)
            },
        )
    }
}
