package com.aiinterview.app.ui.main

import android.content.Intent
import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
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
import com.aiinterview.app.databinding.FragmentSetupBinding
import com.aiinterview.app.ui.adapter.RoleAdapter
import com.aiinterview.app.ui.interview.InterviewActivity
import kotlinx.coroutines.launch

class SetupFragment : Fragment() {

    private var _binding: FragmentSetupBinding? = null
    private val binding get() = _binding!!

    private val viewModel: SetupViewModel by viewModels {
        SetupViewModel.Factory((requireActivity().application as InterviewApp).repository)
    }

    private lateinit var roleAdapter: RoleAdapter

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentSetupBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        roleAdapter = RoleAdapter { role ->
            viewModel.selectRole(role.slug)
        }
        binding.rvRoles.layoutManager = LinearLayoutManager(requireContext())
        binding.rvRoles.adapter = roleAdapter

        binding.etSearchRole.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                viewModel.filterRoles(s?.toString().orEmpty())
            }
            override fun afterTextChanged(s: Editable?) = Unit
        })

        binding.btnLaunchInterview.setOnClickListener {
            val difficultyLabel = when (binding.chipGroupDifficulty.checkedChipId) {
                R.id.chipBeginner -> "Beginner"
                R.id.chipAdvanced -> "Advanced"
                else -> "Intermediate"
            }
            val count = when (binding.chipGroupCount.checkedChipId) {
                R.id.chipCount20 -> 20
                R.id.chipCount50 -> 50
                R.id.chipCount100 -> 100
                else -> 10
            }
            val mode = if (binding.chipGroupMode.checkedChipId == R.id.chipModeText) "text" else "voice"
            viewModel.launchInterview(difficultyLabel, count, mode)
        }

        observeState()
    }

    private fun observeState() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.uiState.collect { state ->
                    binding.progressRoles.visibility = if (state.isLoadingRoles) View.VISIBLE else View.GONE
                    binding.progressLaunch.visibility = if (state.isLaunching) View.VISIBLE else View.GONE
                    binding.btnLaunchInterview.isEnabled = !state.isLaunching && state.allRoles.isNotEmpty()

                    roleAdapter.submitList(state.filteredRoles, state.selectedRoleSlug)

                    if (!state.error.isNullOrBlank()) {
                        binding.tvSetupError.visibility = View.VISIBLE
                        binding.tvSetupError.text = state.error
                    } else {
                        binding.tvSetupError.visibility = View.GONE
                    }

                    state.launchedInterview?.let { interview ->
                        viewModel.clearLaunchedInterview()
                        val intent = Intent(requireContext(), InterviewActivity::class.java).apply {
                            putExtra(InterviewActivity.EXTRA_INTERVIEW_ID, interview.id)
                        }
                        startActivity(intent)
                    }
                }
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
