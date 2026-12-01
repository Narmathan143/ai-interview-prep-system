package com.aiinterview.app.util

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import java.util.Locale
import java.util.UUID

class TextToSpeechHelper(
    context: Context,
    private val onReadyChanged: (Boolean) -> Unit = {},
    private val onSpeakingChanged: (Boolean) -> Unit = {}
) : TextToSpeech.OnInitListener {

    private val mainHandler = Handler(Looper.getMainLooper())
    private var tts: TextToSpeech? = TextToSpeech(context.applicationContext, this)
    private var isReady: Boolean = false

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            val langResult = tts?.setLanguage(Locale.US)
            isReady = langResult != TextToSpeech.LANG_MISSING_DATA &&
                langResult != TextToSpeech.LANG_NOT_SUPPORTED
            tts?.setSpeechRate(1.0f)
            tts?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                override fun onStart(utteranceId: String?) {
                    mainHandler.post { onSpeakingChanged(true) }
                }

                override fun onDone(utteranceId: String?) {
                    mainHandler.post { onSpeakingChanged(false) }
                }

                @Deprecated("Deprecated in Java")
                override fun onError(utteranceId: String?) {
                    mainHandler.post { onSpeakingChanged(false) }
                }

                override fun onError(utteranceId: String?, errorCode: Int) {
                    mainHandler.post { onSpeakingChanged(false) }
                }
            })
        } else {
            isReady = false
        }
        mainHandler.post { onReadyChanged(isReady) }
    }

    fun isAvailable(): Boolean = isReady

    fun speak(text: String, rate: Float = 1.0f): Boolean {
        val cleaned = text.trim()
        if (!isReady || cleaned.isEmpty()) return false
        tts?.setSpeechRate(rate.coerceIn(0.6f, 1.5f))
        val result = tts?.speak(cleaned, TextToSpeech.QUEUE_FLUSH, null, UUID.randomUUID().toString())
        return result == TextToSpeech.SUCCESS
    }

    fun stop() {
        tts?.stop()
        mainHandler.post { onSpeakingChanged(false) }
    }

    fun shutdown() {
        tts?.stop()
        tts?.shutdown()
        tts = null
        isReady = false
    }
}
