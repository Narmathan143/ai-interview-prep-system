package com.aiinterview.app.ui.report

import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.activity.viewModels
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.recyclerview.widget.LinearLayoutManager
import com.aiinterview.app.InterviewApp
import com.aiinterview.app.databinding.ActivityReportBinding
import com.aiinterview.app.ui.adapter.BreakdownDisplayItem
import com.aiinterview.app.ui.adapter.ReportBreakdownAdapter
import com.aiinterview.app.util.DifficultyMapper
import kotlinx.coroutines.launch

class ReportActivity : AppCompatActivity() {

    private lateinit var binding: ActivityReportBinding
    private val viewModel: ReportViewModel by viewModels {
        ReportViewModel.Factory((application as InterviewApp).repository)
    }

    private lateinit var breakdownAdapter: ReportBreakdownAdapter

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityReportBinding.inflate(layoutInflater)
        setContentView(binding.root)

        val interviewId = intent.getStringExtra(EXTRA_INTERVIEW_ID)
        if (interviewId.isNullOrBlank()) {
            finish()
            return
        }

        binding.toolbarReport.setNavigationOnClickListener { finish() }
        binding.btnReportDone.setOnClickListener { finish() }

        breakdownAdapter = ReportBreakdownAdapter()
        binding.rvReportBreakdown.layoutManager = LinearLayoutManager(this)
        binding.rvReportBreakdown.adapter = breakdownAdapter

        observeState()
        viewModel.loadReport(interviewId)
    }

    private fun observeState() {
        lifecycleScope.launch {
            repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.uiState.collect { state ->
                    binding.progressReport.visibility = if (state.isLoading) View.VISIBLE else View.GONE
                    binding.scrollReport.visibility = if (state.isLoading) View.GONE else View.VISIBLE

                    state.error?.let {
                        Toast.makeText(this@ReportActivity, it, Toast.LENGTH_LONG).show()
                    }

                    val report = state.report ?: return@collect
                    val interview = state.interview

                    binding.tvReportRoleTitle.text = interview?.jobRoleTitle ?: "Mock Interview Report"
                    val diffLabel = DifficultyMapper.toDisplayLabel(interview?.difficulty)
                    binding.tvReportMeta.text =
                        "$diffLabel • Answered ${report.questionsAnswered}/${report.questionsTotal} questions"
                    binding.tvReportBigScore.text = report.overallScore.toString()
                    binding.tvReportReadiness.text = DifficultyMapper.formatReadiness(report.readinessLevel)

                    val cat = report.categoryScores
                    binding.tvReportSubscores.text = if (cat != null) {
                        "Technical: ${cat.effectiveTechnical()} • Relevance: ${cat.relevance} • Clarity: ${cat.effectiveClarity()} • Problem-Solving: ${cat.problemSolving} • Confidence: ${cat.confidence}"
                    } else {
                        ""
                    }

                    binding.tvReportSummary.text = report.summary
                    binding.tvReportStrengths.text = formatBullets(report.strengths)
                    binding.tvReportWeaknesses.text = formatBullets(report.effectiveWeaknesses())
                    binding.tvReportSuggestions.text = formatBullets(report.effectiveSuggestions())

                    val answerById = state.answers.associateBy { it.id }
                    val breakdownItems = report.questionBreakdown.map { qb ->
                        BreakdownDisplayItem(
                            breakdown = qb,
                            answer = qb.answer?.let { answerById[it] }
                        )
                    }
                    breakdownAdapter.submitList(breakdownItems)
                }
            }
        }
    }

    private fun formatBullets(items: List<String>): String {
        if (items.isEmpty()) return "• None noted."
        return items.joinToString("\n") { "• $it" }
    }

    companion object {
        const val EXTRA_INTERVIEW_ID = "extra_interview_id"
    }
}
