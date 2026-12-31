package com.reitech.concordia

import java.security.KeyPairGenerator
import java.security.KeyPair
import org.bouncycastle.jce.provider.BouncyCastleProvider
import android.util.Base64
import java.security.KeyStore

object IdentityKeyGen {

    private val provider = BouncyCastleProvider()

    private fun toPem(
        type: String,
        encoded: ByteArray
    ): String {
        val base64 = Base64.encodeToString(
            encoded,
            Base64.NO_WRAP
        )

        val lines = base64.chunked(64).joinToString("\n")

        return "-----BEGIN $type-----\n" +
                "$lines\n" +
                "-----END $type-----\n"
    }

    private fun exportKeys(pair: KeyPair): KeyPairPem {
        return KeyPairPem(
            public = toPem("PUBLIC KEY", pair.public.encoded),
            private = toPem("PRIVATE KEY", pair.private.encoded)
        )
    }

    fun createKeys(): IdentityKeys {

        val kemGenerator = KeyPairGenerator.getInstance(
            "ML-KEM-1024",
            provider
        )

        val dsaGenerator = KeyPairGenerator.getInstance(
            "ML-DSA-87",
            provider
        )

        return IdentityKeys(
            kem = exportKeys(kemGenerator.generateKeyPair()),
            dsa = exportKeys(dsaGenerator.generateKeyPair())
        )
    }

    fun saveToStore(keyId: String, keys: IdentityKeys){
        val store = KeyStore.getInstance("BCFKS", "BC");
        store.load(null, null)

        store.setKeyEntry("identity-${keyId}-kem", keys.kem.private.toByteArray(), null)
        store.setKeyEntry("identity-${keyId}-dsa", keys.dsa.private.toByteArray(), null)

        store.store(null)
    }
}