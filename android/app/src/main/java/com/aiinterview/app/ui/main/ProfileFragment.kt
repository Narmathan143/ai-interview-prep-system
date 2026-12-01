package com.aiinterview.app.ui.main

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.ArrayAdapter
import android.widget.Toast
import androidx.fragment.app.Fragment
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import com.aiinterview.app.InterviewApp
import com.aiinterview.app.databinding.FragmentProfileBinding
import kotlinx.coroutines.launch

class ProfileFragment : Fragment() {

    private var _binding: FragmentProfileBinding? = null
    private val binding get() = _binding!!

    private val viewModel: ProfileViewModel by viewModels {
        ProfileViewModel.Factory((requireActivity().application as InterviewApp).repository)
    }

    private var roleSlugs: List<String> = listOf(
        "java-developer",
        "python-developer",
        "web-developer",
        "frontend-developer",
        "backend-developer",
        "full-stack-developer",
        "database-developer"
    )
    private val expLevels = listOf("fresher", "intern", "junior", "mid", "senior")
    private var fieldsPopulated = false
    private var rolesAppliedFromApi = false

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentProfileBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        binding.spinnerProfileRole.adapter = ArrayAdapter(
            requireContext(),
            android.R.layout.simple_spinner_dropdown_item,
            roleSlugs.map { it.replace("-", " ").replaceFirstChar { c -> c.uppercase() } }
        )

        binding.spinnerProfileExp.adapter = ArrayAdapter(
            requireContext(),
            android.R.layout.simple_spinner_dropdown_item,
            expLevels.map { it.replaceFirstChar { c -> c.uppercase() } }
        )

        binding.btnSaveProfile.setOnClickListener {
            val selectedRole = roleSlugs.getOrElse(binding.spinnerProfileRole.selectedItemPosition) {
                "full-stack-developer"
            }
            val selectedExp = expLevels.getOrElse(binding.spinnerProfileExp.selectedItemPosition) {
                "fresher"
            }
            viewModel.saveProfile(
                fullName = binding.etProfileName.text?.toString().orEmpty(),
                targetRole = selectedRole,
                experienceLevel = selectedExp,
                degree = binding.etProfileDegree.text?.toString().orEmpty(),
                institution = binding.etProfileInstitution.text?.toString().orEmpty(),
                skillsCsv = binding.etProfileSkills.text?.toString().orEmpty(),
                bio = binding.etProfileBio.text?.toString().orEmpty()
            )
        }

        binding.btnProfileLogout.setOnClickListener {
            (activity as? MainActivity)?.redirectToAuth()
        }

        observeState()
    }

    private fun observeState() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.uiState.collect { state ->
                    binding.btnSaveProfile.isEnabled = !state.isSaving

                    if (state.jobRoles.isNotEmpty() && !rolesAppliedFromApi) {
                        rolesAppliedFromApi = true
                        roleSlugs = state.jobRoles.map { it.slug }
                        binding.spinnerProfileRole.adapter = ArrayAdapter(
                            requireContext(),
                            android.R.layout.simple_spinner_dropdown_item,
                            state.jobRoles.map { it.title }
                        )
                        state.user?.targetRole?.let { target ->
                            val idx = roleSlugs.indexOf(target).coerceAtLeast(0)
                            binding.spinnerProfileRole.setSelection(idx)
                        }
                    }

                    val user = state.user
                    if (user != null && !fieldsPopulated) {
                        fieldsPopulated = true
                        binding.tvProfileEmail.text = user.email
                        binding.etProfileName.setText(user.fullName)
                        binding.etProfileDegree.setText(user.education?.degree.orEmpty())
                        binding.etProfileInstitution.setText(user.education?.institution.orEmpty())
                        binding.etProfileSkills.setText(user.skills.joinToString(", "))
                        binding.etProfileBio.setText(user.bio.orEmpty())

                        val roleIdx = roleSlugs.indexOf(user.targetRole).coerceAtLeast(0)
                        if (roleIdx < (binding.spinnerProfileRole.adapter?.count ?: 0)) {
                            binding.spinnerProfileRole.setSelection(roleIdx)
                        }
                        val expIdx = expLevels.indexOf(user.experienceLevel).coerceAtLeast(0)
                        binding.spinnerProfileExp.setSelection(expIdx)
                    }

                    state.message?.let { msg ->
                        Toast.makeText(requireContext(), msg, Toast.LENGTH_SHORT).show()
                        viewModel.clearNotices()
                    }
                    state.error?.let { err ->
                        Toast.makeText(requireContext(), err, Toast.LENGTH_LONG).show()
                        viewModel.clearNotices()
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
