package com.reitech.concordia

import android.util.Log
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin


@CapacitorPlugin(name = "ws")
class WSPlugin : Plugin() {

    @PluginMethod
    fun connect(call: PluginCall) {
        Log.d("TEST", "Hello!")
        val ret = JSObject()
        ret.put("hello", "world");
        call.resolve(ret);
    }
}