package com.aiinterview.app.util

object DifficultyMapper {

    enum class Level(val displayLabel: String, val apiValue: String) {
        BEGINNER("Beginner", "easy"),
        INTERMEDIATE("Intermediate", "medium"),
        ADVANCED("Advanced", "hard")
    }

    fun toApiValue(displayLabel: String): String {
        return when (displayLabel.trim().lowercase()) {
            "beginner", "easy" -> "easy"
            "advanced", "hard" -> "hard"
            else -> "medium"
        }
    }

    fun toDisplayLabel(apiValue: String?): String {
        return when (apiValue?.trim()?.lowercase()) {
            "easy", "beginner" -> "Beginner"
            "hard", "advanced" -> "Advanced"
            else -> "Intermediate"
        }
    }

    fun formatReadiness(readinessLevel: String?): String {
        return when (readinessLevel?.trim()?.lowercase()) {
            "strong_candidate" -> "Strong Candidate"
            "interview_ready" -> "Interview Ready"
            "developing" -> "Developing"
            "needs_improvement" -> "Needs Improvement"
            else -> "Evaluated"
        }
    }

    /**
     * Ordered list of the 7 primary interview categories requested for Android.
     * Backend roles matching these slugs are prioritized at the top.
     */
    val PRIMARY_CATEGORY_SLUGS = listOf(
        "java-developer",
        "python-developer",
        "web-developer",
        "frontend-developer",
        "backend-developer",
        "full-stack-developer",
        "database-developer"
    )
}
