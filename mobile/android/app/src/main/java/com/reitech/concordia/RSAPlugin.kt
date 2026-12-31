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
import com.getcapacitor.JSArray
import org.json.JSONArray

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

        scope.launch {
            try {
                val keys = IdentityKeyGen.createKeys()

                // Same structure as desktop: { kem: { public, private }, dsa: { public, private } }
                val identity = JSObject()
                identity.put("kem", keyPairToJson(keys.kem))
                identity.put("dsa", keyPairToJson(keys.dsa))

                val name = "identity-${keyId}"
                val encrypted = KeyStore.encrypt(name, identity.toString())

                context.dataStore.edit { preferences ->
                    preferences[stringPreferencesKey(name)] = encrypted
                }

                val result = JSObject()
                result.put("dsaPublic", keys.dsa.public)
                result.put("kemPublic", keys.kem.public)
                call.resolve(result)
            } catch (e: Exception) {
                call.reject("Key generation failed", e)
            }
        }
    }

    private fun keyPairToJson(pair: KeyPairPem): JSObject {
        val json = JSObject()
        json.put("public", pair.public)
        json.put("private", pair.private)
        return json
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
                val name = "identity-${keyId}"
                val encrypted = context.dataStore.data.first()[stringPreferencesKey(name)]

                if(encrypted == null){
                    call.reject("Invalid keyId, key not found")
                    return@launch
                }

                val identity = JSObject(KeyStore.decrypt(name, encrypted))
                val privateKey = identity.getJSONObject("dsa").getString("private")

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
        val content = call.getString("content") ?: run {
            call.reject("Content is required")
            return
        }

        val password = call.getString("password") ?: run {
            call.reject("Password is required")
            return
        }

        scope.launch {
            try {
                val exported = JSONArray(IdentityImport.decrypt(content, password))
                val identities = JSArray()
                val entries = mutableMapOf<String, String>()

                for (i in 0 until exported.length()) {
                    val item = exported.getJSONObject(i)
                    val id = item.getString("id")
                    val kem = IdentityImport.kemFromSeed(item.getString("kem"))
                    val dsa = IdentityImport.dsaFromSeed(item.getString("dsa"))

                    val stored = JSObject()
                    stored.put("kem", keyPairToJson(kem))
                    stored.put("dsa", keyPairToJson(dsa))
                    entries["identity-$id"] = KeyStore.encrypt("identity-$id", stored.toString())

                    val user = JSObject()
                    user.put("username", item.getString("username"))
                    user.put("description", item.getString("description"))

                    val publicKeys = JSObject()
                    publicKeys.put("dsaPublic", dsa.public)
                    publicKeys.put("kemPublic", kem.public)

                    val identity = JSObject()
                    identity.put("id", id)
                    identity.put("user", user)
                    identity.put("publicKeys", publicKeys)
                    identities.put(identity)
                }

                // Save only after every identity was read successfully
                context.dataStore.edit { preferences ->
                    entries.forEach { (name, value) -> preferences[stringPreferencesKey(name)] = value }
                }

                val result = JSObject()
                result.put("identities", identities)
                call.resolve(result)
            } catch (e: Exception) {
                call.reject("Import failed", e)
            }
        }
    }
}