package com.reitech.concordia

import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch


@CapacitorPlugin(name = "store")
class StorePlugin: Plugin() {

    private val scope = CoroutineScope(Dispatchers.IO + SupervisorJob())

    @PluginMethod
    fun set(call: PluginCall){
        val key = call.getString("key");
        val value = call.getString("value");

        if(key == null){
            call.reject("Key is required")
            return
        }

        if(value == null){
            call.reject("Value is required")
            return
        }

        scope.launch {
            context.dataStore.edit { preferences -> preferences[stringPreferencesKey(key)] = value }
            call.resolve()
        }
    }

    @PluginMethod
    fun get(call: PluginCall){
        val key = call.getString("key")

        if(key == null){
            call.reject("Key is required")
            return
        }

        scope.launch {
            try{
                val value = context.dataStore.data.first()[stringPreferencesKey(key)]
                val result = JSObject();
                result.put("value", value);
                call.resolve(result)
            }catch(e: Exception){
                call.reject("Failed to get", e)
            }
        }
    }
}