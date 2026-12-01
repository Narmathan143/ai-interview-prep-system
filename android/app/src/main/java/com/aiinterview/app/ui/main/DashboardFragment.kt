package com.aiinterview.app.ui.main

import android.content.Intent
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.recyclerview.widget.LinearLayoutManager
import com.aiinterview.app.InterviewApp
import com.aiinterview.app.R
import com.aiinterview.app.databinding.FragmentDashboardBinding
import com.aiinterview.app.ui.adapter.HistoryAdapter
import com.aiinterview.app.ui.interview.InterviewActivity
import com.aiinterview.app.ui.report.ReportActivity
import kotlinx.coroutines.launch

class DashboardFragment : Fragment() {

    private var _binding: FragmentDashboardBinding? = null
    private val binding get() = _binding!!

    private val viewModel: DashboardViewModel by viewModels {
        DashboardViewModel.Factory((requireActivity().application as InterviewApp).repository)
    }

    private lateinit var recentAdapter: HistoryAdapter

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentDashboardBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        recentAdapter = HistoryAdapter { interview ->
            if (interview.status == "completed") {
                val intent = Intent(requireContext(), ReportActivity::class.java).apply {
                    putExtra(ReportActivity.EXTRA_INTERVIEW_ID, interview.id)
                }
                startActivity(intent)
            } else {
                val intent = Intent(requireContext(), InterviewActivity::class.java).apply {
                    putExtra(InterviewActivity.EXTRA_INTERVIEW_ID, interview.id)
                }
                startActivity(intent)
            }
        }

        binding.rvDashRecent.layoutManager = LinearLayoutManager(requireContext())
        binding.rvDashRecent.adapter = recentAdapter

        binding.btnDashStartInterview.setOnClickListener {
            (activity as? MainActivity)?.navigateToTab(R.id.nav_practice)
        }

        binding.tvViewAllHistory.setOnClickListener {
            (activity as? MainActivity)?.navigateToTab(R.id.nav_history)
        }

        binding.swipeDashboard.setOnRefreshListener {
            viewModel.loadDashboard()
        }

        observeState()
        viewModel.loadDashboard()
    }

    override fun onResume() {
        super.onResume()
        viewModel.loadDashboard()
    }

    private fun observeState() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.uiState.collect { state ->
                    if (state.sessionExpired) {
                        (activity as? MainActivity)?.redirectToAuth()
                        return@collect
                    }

                    binding.swipeDashboard.isRefreshing = state.isLoading

                    val name = state.user?.fullName?.takeIf { it.isNotBlank() } ?: "Student"
                    binding.tvWelcomeName.text = "Welcome, $name"
                    binding.tvWelcomeTrack.text =
                        "Target: ${state.user?.targetRole?.replace("-", " ") ?: "Software Developer"} • ${state.user?.experienceLevel ?: "fresher"}"

                    binding.tvStatTotal.text = state.stats.totalInterviews.toString()
                    binding.tvStatCompleted.text = state.stats.completedInterviews.toString()
                    binding.tvStatAvgScore.text =
                        state.stats.recentAverageScore?.let { "$it%" } ?: "—"

                    if (!state.error.isNullOrBlank()) {
                        binding.tvDashError.visibility = View.VISIBLE
                        binding.tvDashError.text = state.error
                    } else {
                        binding.tvDashError.visibility = View.GONE
                    }

                    recentAdapter.submitList(state.recentInterviews)
                    binding.tvDashEmpty.visibility =
                        if (!state.isLoading && state.recentInterviews.isEmpty()) View.VISIBLE else View.GONE
                }
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
