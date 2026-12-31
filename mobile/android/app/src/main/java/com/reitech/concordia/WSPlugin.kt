package com.reitech.concordia

import android.util.Log
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.util.concurrent.ConcurrentHashMap
import okhttp3.*


@CapacitorPlugin(name = "ws")
class WSPlugin : Plugin() {

    private val client = OkHttpClient()

    private val sockets = ConcurrentHashMap<String, WebSocket>()

    @PluginMethod
    fun connect(call: PluginCall) {
        val url = call.getString("url")?: run {
            call.reject("URL is required");
            return;
        };

        val token = call.getString("token") ?: run {
            call.reject("Token is required");
            return;
        };

        val request = Request.Builder()
            .url(url)
            .addHeader("Authorization", token)
            .build();

        val socket = client.newWebSocket(
            request,
            object: WebSocketListener() {

                override fun onOpen(webSocket: WebSocket, response: Response) {
                    val data = JSObject()
                    data.put("url", url)
                    notifyListeners("connected", data)
                    super.onOpen(webSocket, response)
                }

                override fun onMessage(
                    webSocket: WebSocket,
                    text: String
                ) {
                    val data = JSObject()
                    data.put("message", text)
                    notifyListeners("message", data)
                }

                override fun onFailure(
                    webSocket: WebSocket,
                    t: Throwable,
                    response: Response?
                ) {
                    sockets.remove(url, webSocket)

                    val data = JSObject()
                    data.put("url", url)
                    data.put("error", t.message)
                    notifyListeners("error", data)
                }

                override fun onClosed(
                    webSocket: WebSocket,
                    code: Int,
                    reason: String
                ) {
                    sockets.remove(url, webSocket)

                    val data = JSObject()
                    data.put("url", url)
                    notifyListeners("closed", data)
                }
            }
        )

        sockets.put(url, socket)?.close(1000, "Replaced")

        call.resolve()
    }

    @PluginMethod
    fun closeAll(call: PluginCall){
        sockets.values.forEach {
            it.close(1000, "Closed by client")
        }

        sockets.clear();
        call.resolve();
    }
}