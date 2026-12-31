package com.reitech.concordia

import android.app.KeyguardManager
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricManager.Authenticators.BIOMETRIC_WEAK
import androidx.biometric.BiometricManager.Authenticators.DEVICE_CREDENTIAL
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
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

@CapacitorPlugin(name = "biometric")
class BiometricPlugin : Plugin() {

    private val scope = CoroutineScope(Dispatchers.IO + SupervisorJob())
    private val enabledKey = booleanPreferencesKey("biometric-lock")

    private fun supported() =
        BiometricManager.from(context).canAuthenticate(BIOMETRIC_WEAK) == BiometricManager.BIOMETRIC_SUCCESS

    @PluginMethod
    fun status(call: PluginCall) {
        scope.launch {
            try {
                val result = JSObject()
                result.put("supported", supported())
                result.put("enabled", context.dataStore.data.first()[enabledKey] ?: false)
                call.resolve(result)
            } catch (e: Exception) {
                call.reject("Failed to read lock status", e)
            }
        }
    }

    @PluginMethod
    fun unlock(call: PluginCall) {
        // Screen lock was removed from the phone: don't lock the user out forever
        if (!context.getSystemService(KeyguardManager::class.java).isDeviceSecure) {
            call.resolve()
            return
        }
        prompt(call, "Unlock Concordia") { call.resolve() }
    }

    @PluginMethod
    fun setEnabled(call: PluginCall) {
        val enabled = call.getBoolean("enabled") ?: run {
            call.reject("Enabled is required")
            return
        }
        if (enabled && !supported()) {
            call.reject("Biometrics are not available")
            return
        }

        // Turning it on or off both need authentication
        prompt(call, if (enabled) "Enable app lock" else "Disable app lock") {
            scope.launch {
                try {
                    context.dataStore.edit { it[enabledKey] = enabled }
                    call.resolve()
                } catch (e: Exception) {
                    call.reject("Failed to save", e)
                }
            }
        }
    }

    private fun prompt(call: PluginCall, title: String, onSuccess: () -> Unit) {
        activity.runOnUiThread {
            val callback = object : BiometricPrompt.AuthenticationCallback() {
                override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) = onSuccess()

                // Canceled or locked out. A single bad scan doesn't end up here
                override fun onAuthenticationError(code: Int, message: CharSequence) =
                    call.reject(message.toString(), code.toString())
            }

            val info = BiometricPrompt.PromptInfo.Builder()
                .setTitle(title)
                .setAllowedAuthenticators(BIOMETRIC_WEAK or DEVICE_CREDENTIAL)
                .build()

            BiometricPrompt(activity, ContextCompat.getMainExecutor(context), callback).authenticate(info)
        }
    }
}
