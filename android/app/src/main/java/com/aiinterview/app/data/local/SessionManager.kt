package com.aiinterview.app.data.local

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import com.aiinterview.app.data.model.UserDto
import com.google.gson.Gson

class SessionManager(context: Context) {

    private val gson = Gson()
    private val prefs: SharedPreferences = createSecurePrefs(context.applicationContext)

    private fun createSecurePrefs(context: Context): SharedPreferences {
        return try {
            val masterKey = MasterKey.Builder(context)
                .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
                .build()
            EncryptedSharedPreferences.create(
                context,
                PREFS_NAME,
                masterKey,
                EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
                EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
            )
        } catch (_: Exception) {
            context.getSharedPreferences(FALLBACK_PREFS_NAME, Context.MODE_PRIVATE)
        }
    }

    fun saveSession(token: String, user: UserDto) {
        prefs.edit()
            .putString(KEY_JWT_TOKEN, token)
            .putString(KEY_USER_JSON, gson.toJson(user))
            .apply()
    }

    fun saveUser(user: UserDto) {
        prefs.edit()
            .putString(KEY_USER_JSON, gson.toJson(user))
            .apply()
    }

    fun getToken(): String? = prefs.getString(KEY_JWT_TOKEN, null)?.takeIf { it.isNotBlank() }

    fun getUser(): UserDto? {
        val raw = prefs.getString(KEY_USER_JSON, null) ?: return null
        return try {
            gson.fromJson(raw, UserDto::class.java)
        } catch (_: Exception) {
            null
        }
    }

    fun isLoggedIn(): Boolean = !getToken().isNullOrBlank()

    fun clearSession() {
        prefs.edit().clear().apply()
    }

    companion object {
        private const val PREFS_NAME = "ai_interview_secure_session"
        private const val FALLBACK_PREFS_NAME = "ai_interview_session_fallback"
        private const val KEY_JWT_TOKEN = "jwt_token"
        private const val KEY_USER_JSON = "user_profile_json"
    }
}
