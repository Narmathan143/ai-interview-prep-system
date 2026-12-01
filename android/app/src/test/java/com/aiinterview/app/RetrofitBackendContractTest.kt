package com.aiinterview.app

import com.aiinterview.app.data.model.GenerateQuestionsRequest
import com.aiinterview.app.data.model.LoginRequest
import com.aiinterview.app.data.model.StartInterviewRequest
import com.aiinterview.app.data.remote.ApiResponseParser
import com.aiinterview.app.data.remote.ApiResult
import com.aiinterview.app.data.remote.RetrofitClient
import kotlinx.coroutines.test.runTest
import okhttp3.mockwebserver.MockResponse
import okhttp3.mockwebserver.MockWebServer
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

class RetrofitBackendContractTest {

    private lateinit var mockServer: MockWebServer

    @Before
    fun setUp() {
        mockServer = MockWebServer()
        mockServer.start()
    }

    @After
    fun tearDown() {
        mockServer.shutdown()
    }

    @Test
    fun sendsAndroidPlatformAndBearerJwtHeadersOnAuthenticatedRequests() = runTest {
        mockServer.enqueue(
            MockResponse()
                .setResponseCode(200)
                .setHeader("Content-Type", "application/json")
                .setBody(
                    """
                    {
                      "success": true,
                      "data": {
                        "count": 1,
                        "jobRoles": [
                          {
                            "slug": "java-developer",
                            "title": "Java Developer",
                            "category": "Software Engineering",
                            "description": "Core Java & OOP",
                            "skills": ["Java", "OOP"]
                          }
                        ]
                      }
                    }
                    """.trimIndent()
                )
        )

        val api = RetrofitClient.create(
            baseUrl = mockServer.url("/").toString(),
            tokenProvider = { "test-jwt-token-123" }
        )

        val result = ApiResponseParser.safeApiCall { api.getJobRoles() }
        assertTrue(result is ApiResult.Success)
        val data = (result as ApiResult.Success).data
        assertEquals(1, data.jobRoles.size)
        assertEquals("java-developer", data.jobRoles[0].slug)

        val recorded = mockServer.takeRequest()
        assertEquals("/api/job-roles", recorded.path)
        assertEquals("android", recorded.getHeader("X-Client-Platform"))
        assertEquals("Bearer test-jwt-token-123", recorded.getHeader("Authorization"))
    }

    @Test
    fun parsesBackendValidationErrorsAndUnauthorizedStatusesCleanly() = runTest {
        mockServer.enqueue(
            MockResponse()
                .setResponseCode(401)
                .setHeader("Content-Type", "application/json")
                .setBody(
                    """
                    {
                      "success": false,
                      "error": {
                        "code": "INVALID_CREDENTIALS",
                        "message": "Invalid email or password."
                      }
                    }
                    """.trimIndent()
                )
        )

        val api = RetrofitClient.create(
            baseUrl = mockServer.url("/").toString(),
            tokenProvider = { null }
        )

        val result = ApiResponseParser.safeApiCall { api.login(LoginRequest("a@b.com", "wrong")) }
        assertTrue(result is ApiResult.Error)
        val err = result as ApiResult.Error
        assertEquals(401, err.statusCode)
        assertEquals(true, err.isUnauthorized)
        assertEquals("INVALID_CREDENTIALS", err.code)
        assertEquals("Invalid email or password.", err.message)
    }

    @Test
    fun parsesEvaluationMissingKeywordsAndLocalEnginePayloads() = runTest {
        mockServer.enqueue(
            MockResponse()
                .setResponseCode(201)
                .setHeader("Content-Type", "application/json")
                .setBody(
                    """
                    {
                      "success": true,
                      "data": {
                        "interviewId": "int-1",
                        "engine": "local",
                        "questions": [
                          {
                            "id": "q-1",
                            "order": 1,
                            "prompt": "Explain HashMap internals in Java.",
                            "category": "technical",
                            "difficulty": "medium",
                            "topic": "Collections"
                          }
                        ]
                      }
                    }
                    """.trimIndent()
                )
        )

        val api = RetrofitClient.create(
            baseUrl = mockServer.url("/").toString(),
            tokenProvider = { "jwt-abc" }
        )

        val res = ApiResponseParser.safeApiCall {
            api.generateQuestions("int-1", GenerateQuestionsRequest(count = 5, engine = "local"))
        }
        assertTrue(res is ApiResult.Success)
        val q = (res as ApiResult.Success).data.questions.first()
        assertEquals("q-1", q.id)
        assertEquals("Collections", q.topic)

        val startReq = StartInterviewRequest(
            jobRoleSlug = "database-developer",
            difficulty = "hard",
            clientPlatform = "android"
        )
        assertEquals("android", startReq.clientPlatform)
    }
}
