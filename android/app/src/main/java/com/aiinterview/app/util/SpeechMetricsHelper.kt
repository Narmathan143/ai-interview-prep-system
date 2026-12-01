package com.aiinterview.app.util

import kotlin.math.roundToInt

data class SpeechMetrics(
    val wordCount: Int,
    val fillerWordCount: Int,
    val wordsPerMinute: Double?
)

object SpeechMetricsHelper {

    private val fillerRegex = Regex(
        "\\b(um+|uh+|er+|ah+|like|actually|basically|you know|kind of|sort of)\\b",
        RegexOption.IGNORE_CASE
    )

    fun analyze(text: String, durationSec: Double? = null): SpeechMetrics {
        val cleaned = text.trim()
        val words = if (cleaned.isEmpty()) emptyList() else cleaned.split(Regex("\\s+")).filter { it.isNotBlank() }
        val wordCount = words.size
        val fillerCount = fillerRegex.findAll(cleaned).count()

        val wpm = if (durationSec != null && durationSec > 0.0 && wordCount > 0) {
            ((wordCount / durationSec) * 60.0).roundToInt().toDouble()
        } else {
            null
        }

        return SpeechMetrics(
            wordCount = wordCount,
            fillerWordCount = fillerCount,
            wordsPerMinute = wpm
        )
    }

    fun formatElapsedTimer(totalSeconds: Int): String {
        val safe = totalSeconds.coerceAtLeast(0)
        val mins = safe / 60
        val secs = safe % 60
        return String.format("%02d:%02d", mins, secs)
    }
}
