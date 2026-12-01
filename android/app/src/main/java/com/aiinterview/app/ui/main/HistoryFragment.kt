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
import com.aiinterview.app.databinding.FragmentHistoryBinding
import com.aiinterview.app.ui.adapter.HistoryAdapter
import com.aiinterview.app.ui.interview.InterviewActivity
import com.aiinterview.app.ui.report.ReportActivity
import kotlinx.coroutines.launch

class HistoryFragment : Fragment() {

    private var _binding: FragmentHistoryBinding? = null
    private val binding get() = _binding!!

    private val viewModel: HistoryViewModel by viewModels {
        HistoryViewModel.Factory((requireActivity().application as InterviewApp).repository)
    }

    private lateinit var adapter: HistoryAdapter

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentHistoryBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        adapter = HistoryAdapter { interview ->
            val targetClass = if (interview.status == "completed") {
                ReportActivity::class.java
            } else {
                InterviewActivity::class.java
            }
            val extraKey = if (interview.status == "completed") {
                ReportActivity.EXTRA_INTERVIEW_ID
            } else {
                InterviewActivity.EXTRA_INTERVIEW_ID
            }
            startActivity(Intent(requireContext(), targetClass).putExtra(extraKey, interview.id))
        }

        binding.rvHistory.layoutManager = LinearLayoutManager(requireContext())
        binding.rvHistory.adapter = adapter

        binding.chipGroupHistoryFilter.setOnCheckedStateChangeListener { _, checkedIds ->
            val status = if (checkedIds.contains(R.id.chipHistDone)) "completed" else null
            viewModel.loadHistory(status)
        }

        binding.swipeHistory.setOnRefreshListener {
            viewModel.loadHistory()
        }

        observeState()
        viewModel.loadHistory(null)
    }

    override fun onResume() {
        super.onResume()
        viewModel.loadHistory()
    }

    private fun observeState() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.uiState.collect { state ->
                    binding.swipeHistory.isRefreshing = state.isLoading

                    if (!state.error.isNullOrBlank()) {
                        binding.tvHistoryError.visibility = View.VISIBLE
                        binding.tvHistoryError.text = state.error
                    } else {
                        binding.tvHistoryError.visibility = View.GONE
                    }

                    adapter.submitList(state.interviews)
                    binding.tvHistoryEmpty.visibility =
                        if (!state.isLoading && state.interviews.isEmpty()) View.VISIBLE else View.GONE
                }
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
