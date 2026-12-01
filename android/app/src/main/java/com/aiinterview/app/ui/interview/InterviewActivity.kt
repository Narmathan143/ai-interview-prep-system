package com.aiinterview.app.ui.interview

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.text.Editable
import android.text.TextWatcher
import android.view.View
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import com.aiinterview.app.InterviewApp
import com.aiinterview.app.R
import com.aiinterview.app.data.model.AnswerEvaluationDto
import com.aiinterview.app.databinding.ActivityInterviewBinding
import com.aiinterview.app.ui.report.ReportActivity
import com.aiinterview.app.util.DifficultyMapper
import com.aiinterview.app.util.SpeechMetricsHelper
import com.aiinterview.app.util.TextToSpeechHelper
import com.aiinterview.app.util.VoiceRecognitionHelper
import kotlinx.coroutines.launch

class InterviewActivity : AppCompatActivity() {

    private lateinit var binding: ActivityInterviewBinding
    private val viewModel: InterviewViewModel by viewModels {
        InterviewViewModel.Factory((application as InterviewApp).repository)
    }

    private lateinit var ttsHelper: TextToSpeechHelper
    private lateinit var voiceHelper: VoiceRecognitionHelper

    private val timerHandler = Handler(Looper.getMainLooper())
    private var questionStartTimeMs: Long = System.currentTimeMillis()
    private var renderedQuestionId: String? = null
    private var usedVoiceForCurrentQuestion: Boolean = false
    private var isUpdatingTextProgrammatically: Boolean = false

    private val timerRunnable = object : Runnable {
        override fun run() {
            val elapsedSec = ((System.currentTimeMillis() - questionStartTimeMs) / 1000L).toInt()
            binding.tvInterviewTimer.text = SpeechMetricsHelper.formatElapsedTimer(elapsedSec)
            timerHandler.postDelayed(this, 1000L)
        }
    }

    private val micPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) {
            startVoiceCapture()
        } else {
            binding.tvVoiceStatus.text =
                "Microphone permission denied. Type or edit your answer manually below."
            Toast.makeText(
                this,
                "Microphone permission denied — manual text input is ready.",
                Toast.LENGTH_LONG
            ).show()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityInterviewBinding.inflate(layoutInflater)
        setContentView(binding.root)

        val interviewId = intent.getStringExtra(EXTRA_INTERVIEW_ID)
        if (interviewId.isNullOrBlank()) {
            Toast.makeText(this, "Missing interview session ID.", Toast.LENGTH_SHORT).show()
            finish()
            return
        }

        setupToolbar()
        setupVoiceEngines()
        setupListeners()
        observeState()

        viewModel.loadSession(interviewId)
    }

    private fun setupToolbar() {
        binding.toolbarInterview.setNavigationOnClickListener {
            finish()
        }
    }

    private fun setupVoiceEngines() {
        ttsHelper = TextToSpeechHelper(
            context = this,
            onReadyChanged = { ready ->
                binding.btnSpeakQuestion.isEnabled = ready
                if (ready && binding.switchAutoSpeak.isChecked) {
                    viewModel.uiState.value.currentQuestion?.let { q ->
                        ttsHelper.speak(q.prompt)
                    }
                }
            },
            onSpeakingChanged = { speaking ->
                binding.btnStopTts.visibility = if (speaking) View.VISIBLE else View.GONE
            }
        )

        voiceHelper = VoiceRecognitionHelper(
            context = this,
            onListeningChanged = { listening ->
                if (listening) {
                    usedVoiceForCurrentQuestion = true
                    binding.btnToggleMic.text = getString(R.string.btn_stop_recording)
                    binding.btnToggleMic.setBackgroundColor(ContextCompat.getColor(this, R.color.error))
                    binding.tvVoiceStatus.text = "Listening... speak clearly into your microphone."
                } else {
                    binding.btnToggleMic.text = getString(R.string.btn_start_recording)
                    binding.btnToggleMic.setBackgroundColor(ContextCompat.getColor(this, R.color.secondary))
                    binding.tvVoiceStatus.text = "Tap 'Start Voice Answer' or edit your answer manually."
                }
            },
            onPartialResult = { partial ->
                if (partial.isNotBlank()) {
                    binding.tvPartialTranscript.visibility = View.VISIBLE
                    binding.tvPartialTranscript.text = "Hearing: $partial"
                } else {
                    binding.tvPartialTranscript.visibility = View.GONE
                }
            },
            onFinalResult = { spokenText ->
                val current = binding.etAnswerInput.text?.toString()?.trim().orEmpty()
                val combined = if (current.isEmpty()) spokenText else "$current $spokenText"
                isUpdatingTextProgrammatically = true
                binding.etAnswerInput.setText(combined)
                binding.etAnswerInput.setSelection(combined.length)
                isUpdatingTextProgrammatically = false
                viewModel.updateDraft(combined)
                updateMetricsText(combined)
            },
            onError = { message ->
                binding.tvVoiceStatus.text = message
            }
        )

        if (!voiceHelper.isAvailable()) {
            binding.btnToggleMic.isEnabled = false
            binding.tvVoiceStatus.text =
                "Speech recognition unavailable on this device. Manual answer input below is enabled."
        }
    }

    private fun setupListeners() {
        binding.btnSpeakQuestion.setOnClickListener {
            val prompt = viewModel.uiState.value.currentQuestion?.prompt ?: return@setOnClickListener
            if (!ttsHelper.speak(prompt)) {
                Toast.makeText(this, "Text-to-Speech is not available on this device.", Toast.LENGTH_SHORT).show()
            }
        }

        binding.btnStopTts.setOnClickListener {
            ttsHelper.stop()
        }

        binding.btnToggleMic.setOnClickListener {
            if (voiceHelper.isListening()) {
                voiceHelper.stopListening()
            } else {
                requestMicAndStart()
            }
        }

        binding.etAnswerInput.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                val text = s?.toString().orEmpty()
                if (!isUpdatingTextProgrammatically) {
                    viewModel.updateDraft(text)
                }
                updateMetricsText(text)
            }
            override fun afterTextChanged(s: Editable?) = Unit
        })

        binding.btnPrevQuestion.setOnClickListener {
            stopMediaBeforeSwitch()
            viewModel.goToPrevious()
        }

        binding.btnNextQuestion.setOnClickListener {
            stopMediaBeforeSwitch()
            viewModel.goToNext()
        }

        binding.btnSubmitAnswer.setOnClickListener {
            voiceHelper.stopListening()
            ttsHelper.stop()
            val text = binding.etAnswerInput.text?.toString().orEmpty()
            val elapsedSec = ((System.currentTimeMillis() - questionStartTimeMs) / 1000.0).coerceAtLeast(1.0)
            val spokenSec = voiceHelper.getSpokenDurationSec()
            viewModel.submitCurrentAnswer(
                answerText = text,
                usedVoice = usedVoiceForCurrentQuestion,
                responseTimeSec = elapsedSec,
                spokenDurationSec = spokenSec
            )
        }

        binding.btnFinishInterview.setOnClickListener {
            stopMediaBeforeSwitch()
            viewModel.finishInterview()
        }
    }

    private fun requestMicAndStart() {
        if (!voiceHelper.isAvailable()) {
            binding.tvVoiceStatus.text =
                "Speech recognition service unavailable. Use manual typing below."
            return
        }

        val granted = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.RECORD_AUDIO
        ) == PackageManager.PERMISSION_GRANTED

        if (granted) {
            startVoiceCapture()
        } else {
            micPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
        }
    }

    private fun startVoiceCapture() {
        ttsHelper.stop()
        voiceHelper.startListening()
    }

    private fun stopMediaBeforeSwitch() {
        ttsHelper.stop()
        voiceHelper.stopListening()
    }

    private fun restartTimer() {
        timerHandler.removeCallbacks(timerRunnable)
        questionStartTimeMs = System.currentTimeMillis()
        binding.tvInterviewTimer.text = "00:00"
        timerHandler.postDelayed(timerRunnable, 1000L)
    }

    private fun updateMetricsText(text: String) {
        val spokenSec = voiceHelper.getSpokenDurationSec().takeIf { it > 0.0 }
        val metrics = SpeechMetricsHelper.analyze(text, spokenSec)
        val wpmText = metrics.wordsPerMinute?.let { " • ${it.toInt()} WPM" } ?: ""
        binding.tvAnswerMetrics.text = "${metrics.wordCount} words • ${metrics.fillerWordCount} filler words$wpmText"
    }

    private fun observeState() {
        lifecycleScope.launch {
            repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.uiState.collect { state ->
                    binding.progressSubmitAnswer.visibility =
                        if (state.isSubmitting || state.isFinishing) View.VISIBLE else View.GONE
                    binding.btnSubmitAnswer.isEnabled = !state.isSubmitting && !state.isFinishing
                    binding.btnFinishInterview.isEnabled = !state.isSubmitting && !state.isFinishing

                    state.interview?.let { interview ->
                        binding.toolbarInterview.title = interview.jobRoleTitle
                        binding.tvInterviewDifficulty.text = DifficultyMapper.toDisplayLabel(interview.difficulty)
                    }

                    val total = state.questions.size
                    val currentQ = state.currentQuestion
                    if (total > 0 && currentQ != null) {
                        val pos = state.currentIndex + 1
                        binding.tvInterviewProgress.text = "Question $pos of $total"
                        binding.progressInterviewBar.max = total
                        binding.progressInterviewBar.progress = pos

                        binding.btnPrevQuestion.isEnabled = state.currentIndex > 0
                        binding.btnNextQuestion.isEnabled = state.currentIndex < total - 1

                        if (renderedQuestionId != currentQ.id) {
                            renderedQuestionId = currentQ.id
                            usedVoiceForCurrentQuestion = false
                            voiceHelper.resetDuration()

                            binding.tvQuestionTopic.text =
                                (currentQ.topic.ifBlank { currentQ.category }).uppercase()
                            binding.tvQuestionPrompt.text = currentQ.prompt

                            isUpdatingTextProgrammatically = true
                            binding.etAnswerInput.setText(state.currentDraft)
                            isUpdatingTextProgrammatically = false
                            updateMetricsText(state.currentDraft)

                            restartTimer()

                            if (binding.switchAutoSpeak.isChecked && ttsHelper.isAvailable()) {
                                ttsHelper.speak(currentQ.prompt)
                            }
                        }

                        val eval = state.currentAnswer?.evaluation
                        if (eval != null && eval.isEvaluated) {
                            renderEvaluation(eval)
                        } else {
                            binding.cardInstantEvaluation.visibility = View.GONE
                        }
                    }

                    state.toastMessage?.let { msg ->
                        Toast.makeText(this@InterviewActivity, msg, Toast.LENGTH_SHORT).show()
                        viewModel.clearNotices()
                    }
                    state.error?.let { err ->
                        Toast.makeText(this@InterviewActivity, err, Toast.LENGTH_LONG).show()
                        viewModel.clearNotices()
                    }

                    state.completedInterviewId?.let { doneId ->
                        val intent = Intent(this@InterviewActivity, ReportActivity::class.java).apply {
                            putExtra(ReportActivity.EXTRA_INTERVIEW_ID, doneId)
                        }
                        startActivity(intent)
                        finish()
                    }
                }
            }
        }
    }

    private fun renderEvaluation(eval: AnswerEvaluationDto) {
        binding.cardInstantEvaluation.visibility = View.VISIBLE
        binding.tvEvalScore.text = "${eval.overallScore ?: 0} / 100"
        binding.tvEvalSubscores.text =
            "Technical: ${eval.effectiveTechnical()} • Relevance: ${eval.relevance ?: 0} • Clarity: ${eval.effectiveClarity()} • Problem-Solving: ${eval.problemSolving ?: 0}"
        binding.tvEvalFeedback.text = eval.feedback
        binding.tvEvalStrengths.text = formatBullets(eval.strengths, "None noted.")
        binding.tvEvalWeaknesses.text = formatBullets(eval.weaknesses, "No major weaknesses flagged.")
        binding.tvEvalMissingKeywords.text =
            if (eval.missingKeywords.isNotEmpty()) eval.missingKeywords.joinToString(", ") else "All core keywords covered."
        binding.tvEvalSuggestions.text = formatBullets(eval.effectiveSuggestions(), "Keep practicing structured responses.")
        binding.tvEvalImprovedAnswer.text =
            eval.effectiveImprovedAnswer().ifBlank { "No sample answer available." }
    }

    private fun formatBullets(items: List<String>, fallback: String): String {
        if (items.isEmpty()) return "• $fallback"
        return items.joinToString("\n") { "• $it" }
    }

    override fun onDestroy() {
        super.onDestroy()
        timerHandler.removeCallbacks(timerRunnable)
        ttsHelper.shutdown()
        voiceHelper.release()
    }

    companion object {
        const val EXTRA_INTERVIEW_ID = "extra_interview_id"
    }
}
