package com.aiinterview.app.data.repository

import com.aiinterview.app.data.local.SessionManager
import com.aiinterview.app.data.model.*
import com.aiinterview.app.data.remote.ApiResponseParser.safeApiCall
import com.aiinterview.app.data.remote.ApiResult
import com.aiinterview.app.data.remote.ApiService

class InterviewRepository(
    private val api: ApiService,
    private val sessionManager: SessionManager
) {

    fun isLoggedIn(): Boolean = sessionManager.isLoggedIn()
    fun cachedUser(): UserDto? = sessionManager.getUser()
    fun logout() = sessionManager.clearSession()

    suspend fun checkHealth(): ApiResult<HealthResponse> {
        return try {
            val response = api.getHealth()
            val body = response.body()
            if (response.isSuccessful && body != null) {
                ApiResult.Success(body)
            } else {
                ApiResult.Error("Backend health check failed (HTTP ${response.code()}).", response.code())
            }
        } catch (ex: Exception) {
            ApiResult.Error("Backend unreachable at local host (10.0.2.2:5000). Start the Node.js server.")
        }
    }

    suspend fun login(email: String, password: String): ApiResult<AuthData> {
        val result = safeApiCall { api.login(LoginRequest(email.trim(), password)) }
        if (result is ApiResult.Success) {
            sessionManager.saveSession(result.data.token, result.data.user)
        }
        return result
    }

    suspend fun register(
        fullName: String,
        email: String,
        password: String,
        targetRole: String,
        experienceLevel: String
    ): ApiResult<AuthData> {
        val result = safeApiCall {
            api.register(
                RegisterRequest(
                    fullName = fullName.trim(),
                    email = email.trim(),
                    password = password,
                    targetRole = targetRole,
                    experienceLevel = experienceLevel,
                    preferredMode = "voice"
                )
            )
        }
        if (result is ApiResult.Success) {
            sessionManager.saveSession(result.data.token, result.data.user)
        }
        return result
    }

    suspend fun getProfile(): ApiResult<ProfileData> {
        val result = safeApiCall { api.getProfile() }
        if (result is ApiResult.Success) {
            sessionManager.saveUser(result.data.user)
        } else if (result is ApiResult.Error && result.isUnauthorized) {
            sessionManager.clearSession()
        }
        return result
    }

    suspend fun updateProfile(request: UpdateProfileRequest): ApiResult<ProfileData> {
        val result = safeApiCall { api.updateProfile(request) }
        if (result is ApiResult.Success) {
            sessionManager.saveUser(result.data.user)
        }
        return result
    }

    suspend fun getJobRoles(search: String? = null): ApiResult<JobRolesData> {
        return safeApiCall { api.getJobRoles(search?.takeIf { it.isNotBlank() }) }
    }

    suspend fun startInterviewAndLoadQuestions(
        jobRoleSlug: String,
        difficulty: String,
        interviewType: String,
        mode: String,
        totalQuestions: Int
    ): ApiResult<Pair<InterviewDto, List<QuestionDto>>> {
        val startResult = safeApiCall {
            api.startInterview(
                StartInterviewRequest(
                    jobRoleSlug = jobRoleSlug,
                    difficulty = difficulty,
                    interviewType = interviewType,
                    mode = mode,
                    clientPlatform = "android",
                    totalQuestions = totalQuestions
                )
            )
        }

        val interview = when (startResult) {
            is ApiResult.Success -> startResult.data.interview
            is ApiResult.Error -> return startResult
        }

        val questionsResult = safeApiCall {
            api.generateQuestions(
                interviewId = interview.id,
                request = GenerateQuestionsRequest(count = totalQuestions, regenerate = false, engine = "local")
            )
        }

        return when (questionsResult) {
            is ApiResult.Success -> ApiResult.Success(interview to questionsResult.data.questions)
            is ApiResult.Error -> questionsResult
        }
    }

    suspend fun submitAndEvaluateAnswer(
        interviewId: String,
        questionId: String,
        answerText: String,
        inputMode: String,
        responseTimeSec: Double,
        voiceMetadata: VoiceMetadataDto
    ): ApiResult<AnswerDto> {
        val submitResult = safeApiCall {
            api.submitAnswer(
                interviewId = interviewId,
                request = SubmitAnswerRequest(
                    questionId = questionId,
                    answerText = answerText,
                    inputMode = inputMode,
                    responseTimeSec = responseTimeSec,
                    voiceMetadata = voiceMetadata
                )
            )
        }

        val savedAnswer = when (submitResult) {
            is ApiResult.Success -> submitResult.data.answer
            is ApiResult.Error -> return submitResult
        }

        val evalResult = safeApiCall {
            api.evaluateSingleAnswer(
                interviewId = interviewId,
                answerId = savedAnswer.id,
                request = EvaluateRequest(engine = "local")
            )
        }

        return when (evalResult) {
            is ApiResult.Success -> ApiResult.Success(evalResult.data.answer)
            is ApiResult.Error -> evalResult
        }
    }

    suspend fun finishAndEvaluateInterview(interviewId: String): ApiResult<EvaluateInterviewData> {
        return safeApiCall {
            api.evaluateInterview(interviewId, EvaluateRequest(engine = "local"))
        }
    }

    suspend fun getInterviewHistory(page: Int = 1, limit: Int = 15, status: String? = null): ApiResult<InterviewHistoryData> {
        return safeApiCall { api.getInterviewHistory(page, limit, status) }
    }

    suspend fun getInterviewDetails(interviewId: String): ApiResult<InterviewDetailsData> {
        return safeApiCall { api.getInterviewDetails(interviewId) }
    }

    suspend fun ensureQuestionsLoaded(interviewId: String, count: Int): ApiResult<List<QuestionDto>> {
        val existing = safeApiCall { api.getQuestions(interviewId) }
        if (existing is ApiResult.Success && existing.data.questions.isNotEmpty()) {
            return ApiResult.Success(existing.data.questions)
        }
        val generated = safeApiCall {
            api.generateQuestions(interviewId, GenerateQuestionsRequest(count = count, engine = "local"))
        }
        return when (generated) {
            is ApiResult.Success -> ApiResult.Success(generated.data.questions)
            is ApiResult.Error -> generated
        }
    }
}
