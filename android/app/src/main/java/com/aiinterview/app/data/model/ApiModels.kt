package com.aiinterview.app.data.model

import com.google.gson.annotations.SerializedName

// ==================== GENERIC ENVELOPES ====================

data class ApiResponse<T>(
    val success: Boolean = false,
    val message: String? = null,
    val data: T? = null,
    val error: ApiErrorBody? = null
)

data class ApiErrorBody(
    val code: String? = null,
    val message: String? = null,
    val details: List<ValidationErrorItem>? = null
)

data class ValidationErrorItem(
    val field: String? = null,
    val message: String? = null
)

// ==================== HEALTH ====================

data class HealthResponse(
    val success: Boolean = false,
    val status: String = "degraded",
    val environment: String? = null,
    val services: HealthServices? = null
)

data class HealthServices(
    val database: DatabaseHealth? = null,
    val auth: AuthHealth? = null
)

data class DatabaseHealth(
    val configured: Boolean = false,
    val status: String = "disconnected",
    val pingOk: Boolean = false
)

data class AuthHealth(
    val configured: Boolean = false
)

// ==================== AUTH & USER ====================

data class RegisterRequest(
    val fullName: String,
    val email: String,
    val password: String,
    val targetRole: String = "full-stack-developer",
    val experienceLevel: String = "fresher",
    val preferredMode: String = "voice"
)

data class LoginRequest(
    val email: String,
    val password: String
)

data class AuthData(
    val user: UserDto,
    val token: String,
    val tokenType: String? = "Bearer",
    val expiresIn: String? = null
)

data class EducationDto(
    val degree: String? = "",
    val institution: String? = "",
    val graduationYear: Int? = null
)

data class UserDto(
    val id: String = "",
    val fullName: String = "",
    val email: String = "",
    val role: String = "student",
    val targetRole: String = "full-stack-developer",
    val experienceLevel: String = "fresher",
    val skills: List<String> = emptyList(),
    val education: EducationDto? = null,
    val phone: String? = "",
    val bio: String? = "",
    val preferredMode: String = "voice"
)

data class UserStatsDto(
    val totalInterviews: Int = 0,
    val completedInterviews: Int = 0,
    val recentAverageScore: Int? = null
)

data class ProfileData(
    val user: UserDto,
    val stats: UserStatsDto? = null
)

data class UpdateProfileRequest(
    val fullName: String,
    val targetRole: String,
    val experienceLevel: String,
    val preferredMode: String,
    val skills: List<String>,
    val bio: String,
    val education: EducationDto
)

// ==================== JOB ROLES ====================

data class JobRolesData(
    val count: Int = 0,
    val jobRoles: List<JobRoleDto> = emptyList()
)

data class JobRoleDto(
    val slug: String = "",
    val title: String = "",
    val category: String = "",
    val description: String = "",
    val skills: List<String> = emptyList(),
    val recommendedQuestionCount: Int = 5
)

// ==================== INTERVIEW & QUESTIONS ====================

data class StartInterviewRequest(
    val jobRoleSlug: String,
    val difficulty: String,
    val interviewType: String = "mixed",
    val mode: String = "voice",
    val clientPlatform: String = "android",
    val totalQuestions: Int = 5
)

data class StartInterviewData(
    val interview: InterviewDto
)

data class GenerateQuestionsRequest(
    val count: Int = 5,
    val regenerate: Boolean = false,
    val engine: String = "local"
)

data class QuestionsData(
    val interviewId: String = "",
    val engine: String? = "local",
    val questions: List<QuestionDto> = emptyList()
)

data class QuestionDto(
    val id: String = "",
    val interview: String = "",
    val order: Int = 1,
    val prompt: String = "",
    val category: String = "technical",
    val difficulty: String = "medium",
    val topic: String = "",
    val expectedKeyPoints: List<String> = emptyList(),
    val suggestedTimeLimitSec: Int = 120
)

// ==================== ANSWERS & EVALUATION ====================

data class VoiceMetadataDto(
    val durationSec: Double? = null,
    val wordsPerMinute: Double? = null,
    val fillerWordCount: Int? = null
)

data class SubmitAnswerRequest(
    val questionId: String,
    val answerText: String,
    val inputMode: String = "voice",
    val responseTimeSec: Double? = null,
    val voiceMetadata: VoiceMetadataDto? = null
)

data class SubmitAnswerData(
    val answer: AnswerDto
)

data class EvaluateRequest(
    val engine: String = "local"
)

data class EvaluationScoresDto(
    val overallScore: Int = 0,
    val technicalKnowledge: Int = 0,
    val relevance: Int = 0,
    val clarity: Int = 0,
    val problemSolving: Int = 0,
    val confidenceScore: Int = 0
)

data class AnswerEvaluationDto(
    val isEvaluated: Boolean = false,
    val overallScore: Int? = null,
    val technicalKnowledge: Int? = null,
    val technicalAccuracy: Int? = null,
    val relevance: Int? = null,
    val clarity: Int? = null,
    val communicationClarity: Int? = null,
    val problemSolving: Int? = null,
    val confidenceScore: Int? = null,
    val feedback: String = "",
    val strengths: List<String> = emptyList(),
    val weaknesses: List<String> = emptyList(),
    val matchedKeywords: List<String> = emptyList(),
    val missingKeywords: List<String> = emptyList(),
    val suggestions: List<String> = emptyList(),
    val improvements: List<String> = emptyList(),
    val improvedAnswer: String = "",
    val idealAnswerSummary: String = ""
) {
    fun effectiveTechnical(): Int = technicalKnowledge ?: technicalAccuracy ?: 0
    fun effectiveClarity(): Int = clarity ?: communicationClarity ?: 0
    fun effectiveSuggestions(): List<String> = if (suggestions.isNotEmpty()) suggestions else improvements
    fun effectiveImprovedAnswer(): String = improvedAnswer.ifBlank { idealAnswerSummary }
}

data class AnswerDto(
    val id: String = "",
    val interview: String = "",
    val question: String = "",
    val answerText: String = "",
    val inputMode: String = "voice",
    val responseTimeSec: Double? = null,
    val voiceMetadata: VoiceMetadataDto? = null,
    val evaluation: AnswerEvaluationDto? = null
)

data class EvaluateSingleAnswerData(
    val engine: String? = "local",
    val answer: AnswerDto
)

// ==================== INTERVIEW SUMMARY, REPORT & HISTORY ====================

data class InterviewDto(
    val id: String = "",
    val jobRoleSlug: String = "",
    val jobRoleTitle: String = "",
    val interviewType: String = "mixed",
    val difficulty: String = "medium",
    val mode: String = "voice",
    val clientPlatform: String = "android",
    val totalQuestions: Int = 5,
    val status: String = "in_progress",
    val overallScore: Int? = null,
    val createdAt: String? = null,
    val completedAt: String? = null
)

data class CategoryScoresDto(
    val technicalKnowledge: Int? = null,
    val technicalAccuracy: Int? = null,
    val relevance: Int = 0,
    val clarity: Int? = null,
    val communicationClarity: Int? = null,
    val problemSolving: Int = 0,
    val confidence: Int = 0
) {
    fun effectiveTechnical(): Int = technicalKnowledge ?: technicalAccuracy ?: 0
    fun effectiveClarity(): Int = clarity ?: communicationClarity ?: 0
}

data class VoiceSummaryDto(
    val averageDurationSec: Double? = null,
    val averageWordsPerMinute: Double? = null,
    val totalFillerWords: Int? = null
)

data class QuestionBreakdownDto(
    val question: String = "",
    val answer: String? = null,
    val questionOrder: Int = 1,
    val prompt: String = "",
    val score: Int? = null,
    val feedback: String = ""
)

data class ReportDto(
    val id: String = "",
    val overallScore: Int = 0,
    val readinessLevel: String = "developing",
    val categoryScores: CategoryScoresDto? = null,
    val voiceSummary: VoiceSummaryDto? = null,
    val summary: String = "",
    val strengths: List<String> = emptyList(),
    val weaknesses: List<String> = emptyList(),
    val areasForImprovement: List<String> = emptyList(),
    val suggestions: List<String> = emptyList(),
    val recommendations: List<String> = emptyList(),
    val questionBreakdown: List<QuestionBreakdownDto> = emptyList(),
    val questionsTotal: Int = 0,
    val questionsAnswered: Int = 0,
    val generatedAt: String? = null
) {
    fun effectiveWeaknesses(): List<String> = if (weaknesses.isNotEmpty()) weaknesses else areasForImprovement
    fun effectiveSuggestions(): List<String> = if (suggestions.isNotEmpty()) suggestions else recommendations
}

data class EvaluateInterviewData(
    val interview: InterviewDto,
    val report: ReportDto,
    val answers: List<AnswerDto> = emptyList()
)

data class InterviewDetailsData(
    val interview: InterviewDto,
    val questions: List<QuestionDto> = emptyList(),
    val answers: List<AnswerDto> = emptyList(),
    val report: ReportDto? = null
)

data class PaginationDto(
    val page: Int = 1,
    val limit: Int = 10,
    val total: Int = 0,
    val totalPages: Int = 1
)

data class InterviewHistoryData(
    val interviews: List<InterviewDto> = emptyList(),
    val pagination: PaginationDto? = null
)
