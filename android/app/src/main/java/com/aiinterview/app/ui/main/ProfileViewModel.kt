package com.aiinterview.app.ui.main

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.aiinterview.app.data.model.EducationDto
import com.aiinterview.app.data.model.JobRoleDto
import com.aiinterview.app.data.model.UpdateProfileRequest
import com.aiinterview.app.data.model.UserDto
import com.aiinterview.app.data.remote.ApiResult
import com.aiinterview.app.data.repository.InterviewRepository
import kotlinx.coroutines.async
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class ProfileUiState(
    val isSaving: Boolean = false,
    val user: UserDto? = null,
    val jobRoles: List<JobRoleDto> = emptyList(),
    val message: String? = null,
    val error: String? = null
)

class ProfileViewModel(private val repository: InterviewRepository) : ViewModel() {

    private val _uiState = MutableStateFlow(ProfileUiState(user = repository.cachedUser()))
    val uiState: StateFlow<ProfileUiState> = _uiState.asStateFlow()

    init {
        loadProfile()
    }

    fun loadProfile() {
        viewModelScope.launch {
            val profileDef = async { repository.getProfile() }
            val rolesDef = async { repository.getJobRoles() }

            val profileRes = profileDef.await()
            val rolesRes = rolesDef.await()

            _uiState.value = _uiState.value.copy(
                user = (profileRes as? ApiResult.Success)?.data?.user ?: repository.cachedUser(),
                jobRoles = (rolesRes as? ApiResult.Success)?.data?.jobRoles ?: emptyList(),
                error = (profileRes as? ApiResult.Error)?.message
            )
        }
    }

    fun saveProfile(
        fullName: String,
        targetRole: String,
        experienceLevel: String,
        degree: String,
        institution: String,
        skillsCsv: String,
        bio: String
    ) {
        if (fullName.trim().length < 2) {
            _uiState.value = _uiState.value.copy(error = "Full name must be at least 2 characters.")
            return
        }

        val skills = skillsCsv.split(",").map { it.trim() }.filter { it.isNotEmpty() }
        val request = UpdateProfileRequest(
            fullName = fullName.trim(),
            targetRole = targetRole,
            experienceLevel = experienceLevel,
            preferredMode = _uiState.value.user?.preferredMode ?: "voice",
            skills = skills,
            bio = bio.trim(),
            education = EducationDto(
                degree = degree.trim(),
                institution = institution.trim(),
                graduationYear = _uiState.value.user?.education?.graduationYear
            )
        )

        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isSaving = true, error = null, message = null)
            when (val res = repository.updateProfile(request)) {
                is ApiResult.Success -> {
                    _uiState.value = _uiState.value.copy(
                        isSaving = false,
                        user = res.data.user,
                        message = "Profile saved to MongoDB."
                    )
                }
                is ApiResult.Error -> {
                    _uiState.value = _uiState.value.copy(
                        isSaving = false,
                        error = res.message
                    )
                }
            }
        }
    }

    fun clearNotices() {
        _uiState.value = _uiState.value.copy(message = null, error = null)
    }

    class Factory(private val repository: InterviewRepository) : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T = ProfileViewModel(repository) as T
    }
}
