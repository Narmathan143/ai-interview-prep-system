package com.aiinterview.app.ui.main

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.aiinterview.app.data.model.InterviewDto
import com.aiinterview.app.data.remote.ApiResult
import com.aiinterview.app.data.repository.InterviewRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class HistoryUiState(
    val isLoading: Boolean = false,
    val interviews: List<InterviewDto> = emptyList(),
    val statusFilter: String? = null,
    val error: String? = null
)

class HistoryViewModel(private val repository: InterviewRepository) : ViewModel() {

    private val _uiState = MutableStateFlow(HistoryUiState())
    val uiState: StateFlow<HistoryUiState> = _uiState.asStateFlow()

    fun loadHistory(statusFilter: String? = _uiState.value.statusFilter) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(
                isLoading = true,
                statusFilter = statusFilter,
                error = null
            )
            when (val res = repository.getInterviewHistory(page = 1, limit = 25, status = statusFilter)) {
                is ApiResult.Success -> {
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        interviews = res.data.interviews
                    )
                }
                is ApiResult.Error -> {
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        error = res.message
                    )
                }
            }
        }
    }

    class Factory(private val repository: InterviewRepository) : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T = HistoryViewModel(repository) as T
    }
}
