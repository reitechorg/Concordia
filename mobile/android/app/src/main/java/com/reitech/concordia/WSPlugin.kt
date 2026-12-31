package com.reitech.concordia

import android.os.Handler
import android.os.Looper
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.util.concurrent.TimeUnit
import okhttp3.*


@CapacitorPlugin(name = "ws")
class WSPlugin : Plugin() {

    private val client = OkHttpClient.Builder()
        .pingInterval(20, TimeUnit.SECONDS)
        .build()

    private val handler = Handler(Looper.getMainLooper())

    // Guards sockets, attempts and scheduled retries
    private val lock = Any()
    private val sockets = HashMap<String, WebSocket>()
    private val attempts = HashMap<String, Int>()

    @PluginMethod
    fun connect(call: PluginCall) {
        val url = call.getString("url") ?: run {
            call.reject("URL is required")
            return
        }

        val token = call.getString("token") ?: run {
            call.reject("Token is required")
            return
        }

        try {
            synchronized(lock) {
                attempts.remove(url)
                open(url, token)
            }
            call.resolve()
        } catch (e: IllegalArgumentException) {
            call.reject("Invalid URL or token", e)
        }
    }

    @PluginMethod
    fun closeAll(call: PluginCall) {
        closeSockets()
        call.resolve()
    }

    override fun handleOnDestroy() {
        closeSockets()
        super.handleOnDestroy()
    }

    private fun closeSockets() = synchronized(lock) {
        handler.removeCallbacksAndMessages(null)
        val open = sockets.values.toList()
        sockets.clear()
        attempts.clear()
        open.forEach { it.close(1000, "Closed by client") }
    }

    // Must be called with the lock held
    private fun open(url: String, token: String) {
        val request = Request.Builder()
            .url(url)
            .addHeader("Authorization", token)
            .build()

        val socket = client.newWebSocket(
            request,
            object : WebSocketListener() {

                override fun onOpen(webSocket: WebSocket, response: Response) {
                    synchronized(lock) {
                        if (sockets[url] === webSocket) attempts.remove(url)
                    }

                    val data = JSObject()
                    data.put("url", url)
                    notifyListeners("connected", data)
                }

                override fun onMessage(webSocket: WebSocket, text: String) {
                    val data = JSObject()
                    data.put("message", text)
                    notifyListeners("message", data)
                }

                override fun onFailure(webSocket: WebSocket, t: Throwable, response: Response?) {
                    // Retrying won't help when the token is rejected
                    dropped(url, token, webSocket, retry = response?.code != 401)

                    val data = JSObject()
                    data.put("url", url)
                    data.put("error", t.message)
                    notifyListeners("error", data)
                }

                // onClosed is only called once both sides have closed
                override fun onClosing(webSocket: WebSocket, code: Int, reason: String) {
                    webSocket.close(1000, null)
                }

                override fun onClosed(webSocket: WebSocket, code: Int, reason: String) {
                    dropped(url, token, webSocket, retry = true)

                    val data = JSObject()
                    data.put("url", url)
                    notifyListeners("closed", data)
                }
            }
        )

        sockets.put(url, socket)?.close(1000, "Replaced")
    }

    private fun dropped(url: String, token: String, socket: WebSocket, retry: Boolean) {
        synchronized(lock) {
            // Closed by us or already replaced
            if (sockets[url] !== socket) return
            sockets.remove(url)
            if (!retry) return

            val attempt = (attempts[url] ?: 0) + 1
            attempts[url] = attempt

            val delay = minOf(attempt * 1000L, 30_000L)
            handler.postDelayed({
                synchronized(lock) {
                    // Skip if closed or reconnected in the meantime
                    if (attempts[url] == attempt && !sockets.containsKey(url)) open(url, token)
                }
            }, delay)
        }
    }
}
