package com.aiinterview.app.ui.auth

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.aiinterview.app.data.model.AuthData
import com.aiinterview.app.data.model.HealthResponse
import com.aiinterview.app.data.model.JobRoleDto
import com.aiinterview.app.data.remote.ApiResult
import com.aiinterview.app.data.repository.InterviewRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class AuthUiState(
    val isLoading: Boolean = false,
    val error: String? = null,
    val authSuccess: AuthData? = null,
    val backendStatusText: String = "Checking backend connectivity...",
    val isBackendHealthy: Boolean = false,
    val jobRoles: List<JobRoleDto> = emptyList()
)

class AuthViewModel(private val repository: InterviewRepository) : ViewModel() {

    private val _uiState = MutableStateFlow(AuthUiState())
    val uiState: StateFlow<AuthUiState> = _uiState.asStateFlow()

    init {
        checkHealthAndLoadRoles()
    }

    fun checkHealthAndLoadRoles() {
        viewModelScope.launch {
            val health = repository.checkHealth()
            val statusText: String
            val healthy: Boolean
            when (health) {
                is ApiResult.Success -> {
                    val h: HealthResponse = health.data
                    healthy = h.status == "ok"
                    statusText = if (healthy) {
                        "Backend & MongoDB: Connected"
                    } else {
                        "Backend running (MongoDB/JWT config needed in backend/.env)"
                    }
                }
                is ApiResult.Error -> {
                    healthy = false
                    statusText = health.message
                }
            }

            val roles = when (val rolesRes = repository.getJobRoles()) {
                is ApiResult.Success -> rolesRes.data.jobRoles
                is ApiResult.Error -> emptyList()
            }

            _uiState.value = _uiState.value.copy(
                backendStatusText = statusText,
                isBackendHealthy = healthy,
                jobRoles = roles
            )
        }
    }

    fun login(email: String, password: String) {
        if (email.isBlank() || password.isBlank()) {
            _uiState.value = _uiState.value.copy(error = "Please enter both email and password.")
            return
        }

        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, error = null)
            when (val res = repository.login(email, password)) {
                is ApiResult.Success -> {
                    _uiState.value = _uiState.value.copy(isLoading = false, authSuccess = res.data)
                }
                is ApiResult.Error -> {
                    _uiState.value = _uiState.value.copy(isLoading = false, error = res.message)
                }
            }
        }
    }

    fun register(
        fullName: String,
        email: String,
        password: String,
        targetRole: String,
        experienceLevel: String
    ) {
        if (fullName.trim().length < 2) {
            _uiState.value = _uiState.value.copy(error = "Full name must be at least 2 characters.")
            return
        }
        if (email.isBlank() || !email.contains("@")) {
            _uiState.value = _uiState.value.copy(error = "Please enter a valid email address.")
            return
        }
        if (password.length < 8) {
            _uiState.value = _uiState.value.copy(
                error = "Password must be at least 8 characters and include letters and numbers."
            )
            return
        }

        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, error = null)
            when (val res = repository.register(fullName, email, password, targetRole, experienceLevel)) {
                is ApiResult.Success -> {
                    _uiState.value = _uiState.value.copy(isLoading = false, authSuccess = res.data)
                }
                is ApiResult.Error -> {
                    _uiState.value = _uiState.value.copy(isLoading = false, error = res.message)
                }
            }
        }
    }

    fun clearError() {
        _uiState.value = _uiState.value.copy(error = null)
    }

    class Factory(private val repository: InterviewRepository) : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T = AuthViewModel(repository) as T
    }
}
