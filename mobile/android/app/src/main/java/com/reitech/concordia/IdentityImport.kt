package com.reitech.concordia

import org.bouncycastle.crypto.generators.SCrypt
import org.bouncycastle.jcajce.interfaces.MLDSAPrivateKey
import org.bouncycastle.jcajce.interfaces.MLKEMPrivateKey
import org.bouncycastle.jce.provider.BouncyCastleProvider
import java.security.KeyFactory
import java.security.PrivateKey
import java.security.PublicKey
import java.security.spec.PKCS8EncodedKeySpec
import java.util.Base64
import java.util.zip.Inflater
import java.util.zip.InflaterInputStream
import javax.crypto.Cipher
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.SecretKeySpec

object IdentityImport {
    private const val VERSION: Byte = 1
    private val provider = BouncyCastleProvider()

    // Fixed PKCS#8 headers for a private key that only contains its seed
    private val KEM_PREFIX = hex("3054020100300b060960864801650304040304428040")
    private val DSA_PREFIX = hex("3034020100300b060960864801650304031304228020")

    // Same format as desktop: version (1) | salt (16) | iv (12) | authTag (16) | encrypted
    fun decrypt(content: String, password: String): String {
        val data = Base64.getDecoder().decode(content.trim())
        require(data.size > 45 && data[0] == VERSION) { "Unsupported identity export" }

        val salt = data.copyOfRange(1, 17)
        val iv = data.copyOfRange(17, 29)
        val authTag = data.copyOfRange(29, 45)
        val encrypted = data.copyOfRange(45, data.size)

        // Same defaults as Node's scryptSync
        val key = SCrypt.generate(password.toByteArray(), salt, 16384, 8, 1, 32)

        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.DECRYPT_MODE, SecretKeySpec(key, "AES"), GCMParameterSpec(128, iv))
        // Java expects the tag at the end. Throws if the password is wrong
        val compressed = cipher.doFinal(encrypted + authTag)

        return InflaterInputStream(compressed.inputStream(), Inflater(true)).use {
            String(it.readBytes(), Charsets.UTF_8)
        }
    }

    fun kemFromSeed(seed: String): KeyPairPem {
        val (encoded, key) = load("ML-KEM-1024", KEM_PREFIX, seed, 64)
        return toKeyPair((key as MLKEMPrivateKey).publicKey, encoded)
    }

    fun dsaFromSeed(seed: String): KeyPairPem {
        val (encoded, key) = load("ML-DSA-87", DSA_PREFIX, seed, 32)
        return toKeyPair((key as MLDSAPrivateKey).publicKey, encoded)
    }

    private fun load(algorithm: String, prefix: ByteArray, seed: String, size: Int): Pair<ByteArray, PrivateKey> {
        val raw = Base64.getDecoder().decode(seed)
        require(raw.size == size) { "Invalid $algorithm seed" }
        val encoded = prefix + raw
        return encoded to KeyFactory.getInstance(algorithm, provider).generatePrivate(PKCS8EncodedKeySpec(encoded))
    }

    private fun toKeyPair(publicKey: PublicKey, privateKey: ByteArray) = KeyPairPem(
        public = toPem("PUBLIC KEY", publicKey.encoded),
        private = toPem("PRIVATE KEY", privateKey)
    )

    private fun toPem(type: String, encoded: ByteArray): String {
        val lines = Base64.getEncoder().encodeToString(encoded).chunked(64).joinToString("\n")
        return "-----BEGIN $type-----\n$lines\n-----END $type-----\n"
    }

    private fun hex(value: String) = value.chunked(2).map { it.toInt(16).toByte() }.toByteArray()
}