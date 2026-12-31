package com.reitech.concordia

import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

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

            IdentityKeyGen.saveToStore(keyId, keys)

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