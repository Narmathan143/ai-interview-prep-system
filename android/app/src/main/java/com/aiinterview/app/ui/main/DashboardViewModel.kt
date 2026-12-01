package com.aiinterview.app.ui.main

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.aiinterview.app.data.model.InterviewDto
import com.aiinterview.app.data.model.UserDto
import com.aiinterview.app.data.model.UserStatsDto
import com.aiinterview.app.data.remote.ApiResult
import com.aiinterview.app.data.repository.InterviewRepository
import kotlinx.coroutines.async
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class DashboardUiState(
    val isLoading: Boolean = false,
    val user: UserDto? = null,
    val stats: UserStatsDto = UserStatsDto(),
    val recentInterviews: List<InterviewDto> = emptyList(),
    val error: String? = null,
    val sessionExpired: Boolean = false
)

class DashboardViewModel(private val repository: InterviewRepository) : ViewModel() {

    private val _uiState = MutableStateFlow(DashboardUiState(user = repository.cachedUser()))
    val uiState: StateFlow<DashboardUiState> = _uiState.asStateFlow()

    fun loadDashboard() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, error = null)
            val profileDeferred = async { repository.getProfile() }
            val historyDeferred = async { repository.getInterviewHistory(page = 1, limit = 5) }

            val profileRes = profileDeferred.await()
            val historyRes = historyDeferred.await()

            if (profileRes is ApiResult.Error && profileRes.isUnauthorized) {
                _uiState.value = _uiState.value.copy(isLoading = false, sessionExpired = true)
                return@launch
            }

            val user = (profileRes as? ApiResult.Success)?.data?.user ?: repository.cachedUser()
            val stats = (profileRes as? ApiResult.Success)?.data?.stats ?: UserStatsDto()
            val recent = (historyRes as? ApiResult.Success)?.data?.interviews ?: emptyList()

            val errorMsg = when {
                profileRes is ApiResult.Error -> profileRes.message
                historyRes is ApiResult.Error -> historyRes.message
                else -> null
            }

            _uiState.value = _uiState.value.copy(
                isLoading = false,
                user = user,
                stats = stats,
                recentInterviews = recent,
                error = errorMsg
            )
        }
    }

    class Factory(private val repository: InterviewRepository) : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T = DashboardViewModel(repository) as T
    }
}
