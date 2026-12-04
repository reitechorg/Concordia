package com.reitech.concordia

import android.os.Bundle
import androidx.activity.enableEdgeToEdge
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(WSPlugin::class.java)
        super.onCreate(savedInstanceState)
        this.enableEdgeToEdge()
    }
}
