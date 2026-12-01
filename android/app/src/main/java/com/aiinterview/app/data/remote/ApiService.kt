package com.aiinterview.app.data.remote

import com.aiinterview.app.data.model.*
import retrofit2.Response
import retrofit2.http.*

interface ApiService {

    @GET("api/health")
    suspend fun getHealth(): Response<HealthResponse>

    @POST("api/auth/register")
    suspend fun register(@Body request: RegisterRequest): Response<ApiResponse<AuthData>>

    @POST("api/auth/login")
    suspend fun login(@Body request: LoginRequest): Response<ApiResponse<AuthData>>

    @GET("api/users/profile")
    suspend fun getProfile(): Response<ApiResponse<ProfileData>>

    @PUT("api/users/profile")
    suspend fun updateProfile(@Body request: UpdateProfileRequest): Response<ApiResponse<ProfileData>>

    @GET("api/job-roles")
    suspend fun getJobRoles(
        @Query("search") search: String? = null
    ): Response<ApiResponse<JobRolesData>>

    @POST("api/interviews/start")
    suspend fun startInterview(
        @Body request: StartInterviewRequest
    ): Response<ApiResponse<StartInterviewData>>

    @POST("api/interviews/{interviewId}/questions/generate")
    suspend fun generateQuestions(
        @Path("interviewId") interviewId: String,
        @Body request: GenerateQuestionsRequest = GenerateQuestionsRequest()
    ): Response<ApiResponse<QuestionsData>>

    @GET("api/interviews/{interviewId}/questions")
    suspend fun getQuestions(
        @Path("interviewId") interviewId: String
    ): Response<ApiResponse<QuestionsData>>

    @POST("api/interviews/{interviewId}/answers")
    suspend fun submitAnswer(
        @Path("interviewId") interviewId: String,
        @Body request: SubmitAnswerRequest
    ): Response<ApiResponse<SubmitAnswerData>>

    @POST("api/interviews/{interviewId}/answers/{answerId}/evaluate")
    suspend fun evaluateSingleAnswer(
        @Path("interviewId") interviewId: String,
        @Path("answerId") answerId: String,
        @Body request: EvaluateRequest = EvaluateRequest(engine = "local")
    ): Response<ApiResponse<EvaluateSingleAnswerData>>

    @POST("api/interviews/{interviewId}/evaluate")
    suspend fun evaluateInterview(
        @Path("interviewId") interviewId: String,
        @Body request: EvaluateRequest = EvaluateRequest(engine = "local")
    ): Response<ApiResponse<EvaluateInterviewData>>

    @GET("api/interviews/history")
    suspend fun getInterviewHistory(
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 15,
        @Query("status") status: String? = null
    ): Response<ApiResponse<InterviewHistoryData>>

    @GET("api/interviews/{interviewId}")
    suspend fun getInterviewDetails(
        @Path("interviewId") interviewId: String
    ): Response<ApiResponse<InterviewDetailsData>>
}
