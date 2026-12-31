package com.reitech.concordia

import java.security.KeyPairGenerator
import java.security.KeyPair
import org.bouncycastle.jce.provider.BouncyCastleProvider
import android.util.Base64
import java.nio.charset.Charset
import java.security.KeyFactory
import java.security.spec.PKCS8EncodedKeySpec
import java.security.Signature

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

    private fun fromPem(
        pem: String
    ): ByteArray {
        val base64 = pem.lineSequence().filterNot { it.startsWith("-----") }.joinToString { "" }

        return Base64.decode(base64, Base64.DEFAULT)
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

    fun sign(payload: String, privateKeyPem: String):String{
        val privateKey = KeyFactory.getInstance("ML-DSA-87", provider).generatePrivate(
            PKCS8EncodedKeySpec(fromPem(privateKeyPem)))

        val signature = Signature.getInstance("ML-DSA-87", provider).run {
            initSign(privateKey)
            update(payload.toByteArray(Charsets.UTF_8))
            sign()
        }

        return Base64.encodeToString(signature, Base64.NO_WRAP)
    }
}