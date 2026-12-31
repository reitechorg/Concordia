package com.reitech.concordia

import android.os.Bundle
import androidx.activity.enableEdgeToEdge
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(RSAPlugin::class.java)
        registerPlugin(WSPlugin::class.java)
        registerPlugin(StorePlugin::class.java)
        registerPlugin(BiometricPlugin::class.java)
        super.onCreate(savedInstanceState)
        this.enableEdgeToEdge()
    }
}
