package com.aiinterview.app.ui.interview

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.aiinterview.app.data.model.AnswerDto
import com.aiinterview.app.data.model.InterviewDto
import com.aiinterview.app.data.model.QuestionDto
import com.aiinterview.app.data.model.VoiceMetadataDto
import com.aiinterview.app.data.remote.ApiResult
import com.aiinterview.app.data.repository.InterviewRepository
import com.aiinterview.app.util.SpeechMetricsHelper
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class InterviewUiState(
    val isLoading: Boolean = false,
    val isSubmitting: Boolean = false,
    val isFinishing: Boolean = false,
    val interview: InterviewDto? = null,
    val questions: List<QuestionDto> = emptyList(),
    val currentIndex: Int = 0,
    val answersByQuestionId: Map<String, AnswerDto> = emptyMap(),
    val draftsByQuestionId: Map<String, String> = emptyMap(),
    val error: String? = null,
    val toastMessage: String? = null,
    val completedInterviewId: String? = null
) {
    val currentQuestion: QuestionDto?
        get() = questions.getOrNull(currentIndex)

    val currentAnswer: AnswerDto?
        get() = currentQuestion?.let { answersByQuestionId[it.id] }

    val currentDraft: String
        get() = currentQuestion?.let { draftsByQuestionId[it.id] ?: answersByQuestionId[it.id]?.answerText } ?: ""
}

class InterviewViewModel(private val repository: InterviewRepository) : ViewModel() {

    private val _uiState = MutableStateFlow(InterviewUiState())
    val uiState: StateFlow<InterviewUiState> = _uiState.asStateFlow()

    fun loadSession(interviewId: String) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, error = null)
            when (val res = repository.getInterviewDetails(interviewId)) {
                is ApiResult.Success -> {
                    val details = res.data
                    var questions = details.questions
                    if (questions.isEmpty()) {
                        val ensured = repository.ensureQuestionsLoaded(
                            interviewId = details.interview.id,
                            count = details.interview.totalQuestions.coerceAtLeast(1)
                        )
                        if (ensured is ApiResult.Success) {
                            questions = ensured.data
                        } else if (ensured is ApiResult.Error) {
                            _uiState.value = _uiState.value.copy(isLoading = false, error = ensured.message)
                            return@launch
                        }
                    }

                    val answersMap = details.answers.associateBy { it.question }
                    val draftsMap = details.answers.associate { it.question to it.answerText }

                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        interview = details.interview,
                        questions = questions,
                        currentIndex = 0,
                        answersByQuestionId = answersMap,
                        draftsByQuestionId = draftsMap
                    )
                }
                is ApiResult.Error -> {
                    _uiState.value = _uiState.value.copy(isLoading = false, error = res.message)
                }
            }
        }
    }

    fun updateDraft(text: String) {
        val q = _uiState.value.currentQuestion ?: return
        val updated = _uiState.value.draftsByQuestionId.toMutableMap()
        updated[q.id] = text
        _uiState.value = _uiState.value.copy(draftsByQuestionId = updated)
    }

    fun goToPrevious() {
        val idx = _uiState.value.currentIndex
        if (idx > 0) {
            _uiState.value = _uiState.value.copy(currentIndex = idx - 1)
        }
    }

    fun goToNext() {
        val idx = _uiState.value.currentIndex
        if (idx < _uiState.value.questions.lastIndex) {
            _uiState.value = _uiState.value.copy(currentIndex = idx + 1)
        }
    }

    fun submitCurrentAnswer(
        answerText: String,
        usedVoice: Boolean,
        responseTimeSec: Double,
        spokenDurationSec: Double
    ) {
        val interview = _uiState.value.interview ?: return
        val question = _uiState.value.currentQuestion ?: return
        val cleaned = answerText.trim()

        if (cleaned.isEmpty()) {
            _uiState.value = _uiState.value.copy(toastMessage = "Please speak or type your answer before submitting.")
            return
        }

        val effectiveDuration = if (spokenDurationSec > 0.0) spokenDurationSec else responseTimeSec
        val metrics = SpeechMetricsHelper.analyze(cleaned, effectiveDuration)

        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isSubmitting = true, error = null)
            when (
                val res = repository.submitAndEvaluateAnswer(
                    interviewId = interview.id,
                    questionId = question.id,
                    answerText = cleaned,
                    inputMode = if (usedVoice) "voice" else "text",
                    responseTimeSec = responseTimeSec,
                    voiceMetadata = VoiceMetadataDto(
                        durationSec = if (spokenDurationSec > 0.0) spokenDurationSec else null,
                        wordsPerMinute = if (usedVoice) metrics.wordsPerMinute else null,
                        fillerWordCount = metrics.fillerWordCount
                    )
                )
            ) {
                is ApiResult.Success -> {
                    val saved = res.data
                    val updatedAnswers = _uiState.value.answersByQuestionId.toMutableMap()
                    updatedAnswers[question.id] = saved
                    val updatedDrafts = _uiState.value.draftsByQuestionId.toMutableMap()
                    updatedDrafts[question.id] = cleaned

                    val score = saved.evaluation?.overallScore ?: 0
                    _uiState.value = _uiState.value.copy(
                        isSubmitting = false,
                        answersByQuestionId = updatedAnswers,
                        draftsByQuestionId = updatedDrafts,
                        toastMessage = "Answer saved & evaluated ($score/100)."
                    )
                }
                is ApiResult.Error -> {
                    _uiState.value = _uiState.value.copy(
                        isSubmitting = false,
                        error = res.message
                    )
                }
            }
        }
    }

    fun finishInterview() {
        val interview = _uiState.value.interview ?: return
        if (_uiState.value.answersByQuestionId.isEmpty()) {
            _uiState.value = _uiState.value.copy(
                toastMessage = "Submit at least one answer before finishing the interview."
            )
            return
        }

        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isFinishing = true, error = null)
            when (val res = repository.finishAndEvaluateInterview(interview.id)) {
                is ApiResult.Success -> {
                    _uiState.value = _uiState.value.copy(
                        isFinishing = false,
                        completedInterviewId = interview.id
                    )
                }
                is ApiResult.Error -> {
                    _uiState.value = _uiState.value.copy(
                        isFinishing = false,
                        error = res.message
                    )
                }
            }
        }
    }

    fun clearNotices() {
        _uiState.value = _uiState.value.copy(error = null, toastMessage = null)
    }

    class Factory(private val repository: InterviewRepository) : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T = InterviewViewModel(repository) as T
    }
}
