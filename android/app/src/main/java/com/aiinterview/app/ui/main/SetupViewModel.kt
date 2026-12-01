package com.aiinterview.app.ui.main

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.aiinterview.app.data.model.InterviewDto
import com.aiinterview.app.data.model.JobRoleDto
import com.aiinterview.app.data.remote.ApiResult
import com.aiinterview.app.data.repository.InterviewRepository
import com.aiinterview.app.util.DifficultyMapper
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class SetupUiState(
    val isLoadingRoles: Boolean = false,
    val isLaunching: Boolean = false,
    val allRoles: List<JobRoleDto> = emptyList(),
    val filteredRoles: List<JobRoleDto> = emptyList(),
    val selectedRoleSlug: String = "java-developer",
    val error: String? = null,
    val launchedInterview: InterviewDto? = null
)

class SetupViewModel(private val repository: InterviewRepository) : ViewModel() {

    private val _uiState = MutableStateFlow(SetupUiState())
    val uiState: StateFlow<SetupUiState> = _uiState.asStateFlow()

    init {
        loadRoles()
    }

    fun loadRoles() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoadingRoles = true, error = null)
            when (val res = repository.getJobRoles()) {
                is ApiResult.Success -> {
                    val sorted = prioritizePrimaryCategories(res.data.jobRoles)
                    val defaultSlug = sorted.firstOrNull()?.slug ?: "java-developer"
                    _uiState.value = _uiState.value.copy(
                        isLoadingRoles = false,
                        allRoles = sorted,
                        filteredRoles = sorted,
                        selectedRoleSlug = defaultSlug
                    )
                }
                is ApiResult.Error -> {
                    _uiState.value = _uiState.value.copy(
                        isLoadingRoles = false,
                        error = res.message
                    )
                }
            }
        }
    }

    private fun prioritizePrimaryCategories(roles: List<JobRoleDto>): List<JobRoleDto> {
        val priorityIndex = DifficultyMapper.PRIMARY_CATEGORY_SLUGS.withIndex().associate { it.value to it.index }
        return roles.sortedWith(
            compareBy<JobRoleDto> { priorityIndex[it.slug] ?: Int.MAX_VALUE }
                .thenBy { it.title }
        )
    }

    fun filterRoles(query: String) {
        val q = query.trim().lowercase()
        val list = if (q.isEmpty()) {
            _uiState.value.allRoles
        } else {
            _uiState.value.allRoles.filter { role ->
                role.title.lowercase().contains(q) ||
                    role.category.lowercase().contains(q) ||
                    role.skills.any { it.lowercase().contains(q) }
            }
        }
        _uiState.value = _uiState.value.copy(filteredRoles = list)
    }

    fun selectRole(slug: String) {
        _uiState.value = _uiState.value.copy(selectedRoleSlug = slug)
    }

    fun launchInterview(difficultyLabel: String, totalQuestions: Int, mode: String) {
        val roleSlug = _uiState.value.selectedRoleSlug
        if (roleSlug.isBlank()) {
            _uiState.value = _uiState.value.copy(error = "Please select an interview category first.")
            return
        }

        val apiDifficulty = DifficultyMapper.toApiValue(difficultyLabel)
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLaunching = true, error = null)
            when (
                val res = repository.startInterviewAndLoadQuestions(
                    jobRoleSlug = roleSlug,
                    difficulty = apiDifficulty,
                    interviewType = "mixed",
                    mode = mode,
                    totalQuestions = totalQuestions
                )
            ) {
                is ApiResult.Success -> {
                    _uiState.value = _uiState.value.copy(
                        isLaunching = false,
                        launchedInterview = res.data.first
                    )
                }
                is ApiResult.Error -> {
                    _uiState.value = _uiState.value.copy(
                        isLaunching = false,
                        error = res.message
                    )
                }
            }
        }
    }

    fun clearLaunchedInterview() {
        _uiState.value = _uiState.value.copy(launchedInterview = null)
    }

    class Factory(private val repository: InterviewRepository) : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T = SetupViewModel(repository) as T
    }
}
