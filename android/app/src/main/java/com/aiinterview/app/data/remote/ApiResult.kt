package com.aiinterview.app.data.remote

import com.aiinterview.app.data.model.ApiResponse
import com.google.gson.Gson
import retrofit2.Response
import java.io.IOException
import java.net.SocketTimeoutException

sealed class ApiResult<out T> {
    data class Success<T>(val data: T) : ApiResult<T>()
    data class Error(
        val message: String,
        val statusCode: Int? = null,
        val code: String? = null,
        val isUnauthorized: Boolean = false
    ) : ApiResult<Nothing>()
}

object ApiResponseParser {
    private val gson = Gson()

    fun parseErrorBody(rawJson: String?, statusCode: Int): ApiResult.Error {
        if (!rawJson.isNullOrBlank()) {
            try {
                val parsed = gson.fromJson(rawJson, ApiResponse::class.java)
                val err = parsed?.error
                val baseMsg = err?.message ?: "Request failed (HTTP $statusCode)."
                val detailsText = err?.details
                    ?.mapNotNull { it.message }
                    ?.takeIf { it.isNotEmpty() }
                    ?.joinToString(" ")
                val fullMessage = if (detailsText != null) "$baseMsg $detailsText" else baseMsg
                return ApiResult.Error(
                    message = fullMessage,
                    statusCode = statusCode,
                    code = err?.code,
                    isUnauthorized = statusCode == 401
                )
            } catch (_: Exception) {
                // fall through to generic status message
            }
        }
        return ApiResult.Error(
            message = "Server returned error HTTP $statusCode.",
            statusCode = statusCode,
            isUnauthorized = statusCode == 401
        )
    }

    suspend fun <T> safeApiCall(call: suspend () -> Response<ApiResponse<T>>): ApiResult<T> {
        return try {
            val response = call()
            if (response.isSuccessful) {
                val body = response.body()
                if (body != null && body.success && body.data != null) {
                    ApiResult.Success(body.data)
                } else {
                    ApiResult.Error(
                        message = body?.error?.message ?: body?.message ?: "Empty response from server.",
                        statusCode = response.code(),
                        code = body?.error?.code
                    )
                }
            } else {
                val rawError = response.errorBody()?.string()
                parseErrorBody(rawError, response.code())
            }
        } catch (_: SocketTimeoutException) {
            ApiResult.Error(
                message = "Request timed out. Verify the Node.js backend is running and reachable.",
                code = "NETWORK_TIMEOUT"
            )
        } catch (_: IOException) {
            ApiResult.Error(
                message = "Unable to connect to the backend server. Ensure Node.js is running on port 5000 (10.0.2.2 for Emulator).",
                code = "NETWORK_UNREACHABLE"
            )
        } catch (ex: Exception) {
            ApiResult.Error(
                message = ex.localizedMessage ?: "Unexpected network error.",
                code = "UNEXPECTED_ERROR"
            )
        }
    }
}
