package com.aiinterview.app

import com.aiinterview.app.util.DifficultyMapper
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class DifficultyMapperTest {

    @Test
    fun mapsDisplayDifficultiesToBackendApiValues() {
        assertEquals("easy", DifficultyMapper.toApiValue("Beginner"))
        assertEquals("medium", DifficultyMapper.toApiValue("Intermediate"))
        assertEquals("hard", DifficultyMapper.toApiValue("Advanced"))
    }

    @Test
    fun mapsApiDifficultiesToDisplayLabels() {
        assertEquals("Beginner", DifficultyMapper.toDisplayLabel("easy"))
        assertEquals("Intermediate", DifficultyMapper.toDisplayLabel("medium"))
        assertEquals("Advanced", DifficultyMapper.toDisplayLabel("hard"))
    }

    @Test
    fun includesAllSevenRequestedInterviewCategories() {
        val required = listOf(
            "java-developer",
            "python-developer",
            "web-developer",
            "frontend-developer",
            "backend-developer",
            "full-stack-developer",
            "database-developer"
        )
        assertTrue(DifficultyMapper.PRIMARY_CATEGORY_SLUGS.containsAll(required))
    }
}
