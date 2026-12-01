package com.aiinterview.app

import com.aiinterview.app.util.SpeechMetricsHelper
import org.junit.Assert.assertEquals
import org.junit.Test

class SpeechMetricsHelperTest {

    @Test
    fun computesWordCountFillerWordsAndWpmAccurately() {
        val sample = "Um I actually designed a REST API with Express and MongoDB Atlas for mobile clients."
        val metrics = SpeechMetricsHelper.analyze(sample, durationSec = 10.0)

        assertEquals(15, metrics.wordCount)
        assertEquals(2, metrics.fillerWordCount)
        assertEquals(90.0, metrics.wordsPerMinute!!, 0.1)
    }

    @Test
    fun formatsElapsedTimerCorrectly() {
        assertEquals("00:00", SpeechMetricsHelper.formatElapsedTimer(0))
        assertEquals("01:05", SpeechMetricsHelper.formatElapsedTimer(65))
        assertEquals("10:30", SpeechMetricsHelper.formatElapsedTimer(630))
    }
}
