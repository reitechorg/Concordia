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
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.first

data class KeyPairPem(
    val public: String,
    val private: String
)

data class IdentityKeys(
    val kem: KeyPairPem,
    val dsa: KeyPairPem
)

@CapacitorPlugin(name = "rsa")
class RSAPlugin: Plugin() {

    private val scope = CoroutineScope(Dispatchers.IO + SupervisorJob())

    @PluginMethod
    fun create(call: PluginCall){
        val keyId = call.getString("keyId") ?: run {
            call.reject("KeyId is required");
            return
        }

        try {
            val keys = IdentityKeyGen.createKeys()

            val result = JSObject()
            result.put(
                "dsaPublic",
                keys.dsa.public
            );
            result.put(
                "kemPublic",
                keys.kem.public
            )

            scope.launch {
                context.dataStore.edit {
                        preferences -> preferences[stringPreferencesKey("identity-${keyId}-kem")] = keys.kem.private
                }

                context.dataStore.edit {
                        preferences -> preferences[stringPreferencesKey("identity-${keyId}-dsa")] = keys.dsa.private
                }
            }

            call.resolve(result)

        } catch (e: Exception) {
            call.reject("Key generation failed", e)
        }
    }

    @PluginMethod
    fun getPublic(call: PluginCall){
        val keyId = call.getString("keyId") ?: run {
            call.reject("KeyID is required");
            return
        }
    }

    @PluginMethod
    fun sign(call: PluginCall){
        val payload = call.getString("payload") ?: run {
            call.reject("Payload is required");
            return
        }

        val keyId = call.getString("keyId") ?: run {
            call.reject("KeyID is required");
            return
        }

        scope.launch {
            try {
                val privateKey = context.dataStore.data.first()[stringPreferencesKey("identity-${keyId}-dsa")];

                if(privateKey == null){
                    call.reject("Invalid keyId, key not found")
                    return@launch
                }

                val result = JSObject();
                result.put("signature", IdentityKeyGen.sign(payload, privateKey))
                call.resolve(result);
            }catch(e: Exception){
                call.reject("Signing failed", e)
            }
        }
    }

    @PluginMethod
    fun delete(call: PluginCall){
        val keyId = call.getString("keyId") ?: run {
            call.reject("KeyID is required");
            return
        }
    }

    @PluginMethod
    fun export(call: PluginCall){
        call.reject("Not implemented")
        return
    }

    @PluginMethod
    fun import(call: PluginCall){
        call.reject("Not implemented")
        return
    }
}