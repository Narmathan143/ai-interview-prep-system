package com.aiinterview.app.util

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import java.util.Locale

class VoiceRecognitionHelper(
    private val context: Context,
    private val onListeningChanged: (Boolean) -> Unit,
    private val onPartialResult: (String) -> Unit,
    private val onFinalResult: (String) -> Unit,
    private val onError: (String) -> Unit
) {

    private var speechRecognizer: SpeechRecognizer? = null
    private var listening: Boolean = false
    private var startedAtMs: Long = 0L
    private var accumulatedDurationSec: Double = 0.0

    fun isAvailable(): Boolean = SpeechRecognizer.isRecognitionAvailable(context)

    fun isListening(): Boolean = listening

    fun startListening() {
        if (!isAvailable()) {
            onError("Speech recognition service is not available on this device. Please type your answer manually.")
            return
        }

        if (listening) return

        destroyRecognizer()
        val recognizer = SpeechRecognizer.createSpeechRecognizer(context)
        recognizer.setRecognitionListener(object : RecognitionListener {
            override fun onReadyForSpeech(params: Bundle?) {
                listening = true
                startedAtMs = System.currentTimeMillis()
                onListeningChanged(true)
            }

            override fun onBeginningOfSpeech() = Unit
            override fun onRmsChanged(rmsdB: Float) = Unit
            override fun onBufferReceived(buffer: ByteArray?) = Unit

            override fun onEndOfSpeech() {
                recordElapsed()
                listening = false
                onListeningChanged(false)
            }

            override fun onError(error: Int) {
                recordElapsed()
                listening = false
                onListeningChanged(false)
                onPartialResult("")
                val friendly = when (error) {
                    SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ->
                        "Microphone permission denied. Grant permission or type your answer manually."
                    SpeechRecognizer.ERROR_AUDIO ->
                        "Audio recording error. Check microphone or type manually."
                    SpeechRecognizer.ERROR_NO_MATCH ->
                        "No speech recognized. Tap the mic to retry or type manually."
                    SpeechRecognizer.ERROR_SPEECH_TIMEOUT ->
                        "Listening timed out. Tap the mic to continue speaking or edit below."
                    SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT ->
                        "Speech recognition network issue. You can continue typing your answer manually."
                    else ->
                        "Speech recognition stopped (code $error). Manual answer input is available."
                }
                onError(friendly)
            }

            override fun onResults(results: Bundle?) {
                recordElapsed()
                listening = false
                onListeningChanged(false)
                onPartialResult("")
                val matches = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                val best = matches?.firstOrNull()?.trim().orEmpty()
                if (best.isNotEmpty()) {
                    onFinalResult(best)
                }
            }

            override fun onPartialResults(partialResults: Bundle?) {
                val partial = partialResults
                    ?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                    ?.firstOrNull()
                    ?.trim()
                    .orEmpty()
                onPartialResult(partial)
            }

            override fun onEvent(eventType: Int, params: Bundle?) = Unit
        })

        speechRecognizer = recognizer

        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, Locale.US.toLanguageTag())
            putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
            putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
        }

        try {
            recognizer.startListening(intent)
        } catch (ex: Exception) {
            listening = false
            onListeningChanged(false)
            onError("Could not start voice recognition. Please type your answer manually.")
        }
    }

    fun stopListening() {
        recordElapsed()
        listening = false
        try {
            speechRecognizer?.stopListening()
        } catch (_: Exception) {
            // ignore
        }
        onListeningChanged(false)
        onPartialResult("")
    }

    fun resetDuration() {
        accumulatedDurationSec = 0.0
        startedAtMs = 0L
    }

    fun getSpokenDurationSec(): Double {
        var total = accumulatedDurationSec
        if (listening && startedAtMs > 0L) {
            total += (System.currentTimeMillis() - startedAtMs) / 1000.0
        }
        return total
    }

    private fun recordElapsed() {
        if (startedAtMs > 0L) {
            accumulatedDurationSec += ((System.currentTimeMillis() - startedAtMs) / 1000.0).coerceAtLeast(0.0)
            startedAtMs = 0L
        }
    }

    private fun destroyRecognizer() {
        try {
            speechRecognizer?.cancel()
            speechRecognizer?.destroy()
        } catch (_: Exception) {
            // ignore
        }
        speechRecognizer = null
    }

    fun release() {
        stopListening()
        destroyRecognizer()
    }
}
