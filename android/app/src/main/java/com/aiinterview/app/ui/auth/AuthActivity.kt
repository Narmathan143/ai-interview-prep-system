package com.aiinterview.app.ui.auth

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.ArrayAdapter
import android.widget.Toast
import androidx.activity.viewModels
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import com.aiinterview.app.InterviewApp
import com.aiinterview.app.R
import com.aiinterview.app.databinding.ActivityAuthBinding
import com.aiinterview.app.ui.main.MainActivity
import kotlinx.coroutines.launch

class AuthActivity : AppCompatActivity() {

    private lateinit var binding: ActivityAuthBinding
    private val viewModel: AuthViewModel by viewModels {
        AuthViewModel.Factory((application as InterviewApp).repository)
    }

    private var isRegisterMode = false
    private var rolesAppliedFromApi = false
    private var roleSlugs: List<String> = listOf(
        "full-stack-developer",
        "java-developer",
        "python-developer",
        "web-developer",
        "frontend-developer",
        "backend-developer",
        "database-developer"
    )
    private val experienceLevels = listOf("fresher", "intern", "junior", "mid", "senior")

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityAuthBinding.inflate(layoutInflater)
        setContentView(binding.root)

        setupSpinners()
        setupListeners()
        observeState()
    }

    private fun setupSpinners() {
        binding.spinnerExperienceLevel.adapter = ArrayAdapter(
            this,
            android.R.layout.simple_spinner_dropdown_item,
            experienceLevels.map { it.replaceFirstChar { c -> c.uppercase() } }
        )

        binding.spinnerTargetRole.adapter = ArrayAdapter(
            this,
            android.R.layout.simple_spinner_dropdown_item,
            roleSlugs.map { it.replace("-", " ").replaceFirstChar { c -> c.uppercase() } }
        )
    }

    private fun setupListeners() {
        binding.toggleAuthMode.addOnButtonCheckedListener { _, checkedId, isChecked ->
            if (!isChecked) return@addOnButtonCheckedListener
            isRegisterMode = checkedId == R.id.btnTabRegister
            binding.tilFullName.visibility = if (isRegisterMode) View.VISIBLE else View.GONE
            binding.layoutRegisterExtras.visibility = if (isRegisterMode) View.VISIBLE else View.GONE
            binding.btnAuthSubmit.text =
                getString(if (isRegisterMode) R.string.btn_create_account else R.string.btn_sign_in)
            viewModel.clearError()
        }

        binding.tvBackendStatus.setOnClickListener {
            viewModel.checkHealthAndLoadRoles()
        }

        binding.btnAuthSubmit.setOnClickListener {
            val email = binding.etEmail.text?.toString().orEmpty()
            val password = binding.etPassword.text?.toString().orEmpty()

            if (isRegisterMode) {
                val fullName = binding.etFullName.text?.toString().orEmpty()
                val roleSlug = roleSlugs.getOrElse(binding.spinnerTargetRole.selectedItemPosition) {
                    "full-stack-developer"
                }
                val exp = experienceLevels.getOrElse(binding.spinnerExperienceLevel.selectedItemPosition) {
                    "fresher"
                }
                viewModel.register(fullName, email, password, roleSlug, exp)
            } else {
                viewModel.login(email, password)
            }
        }
    }

    private fun observeState() {
        lifecycleScope.launch {
            repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.uiState.collect { state ->
                    binding.progressAuth.visibility = if (state.isLoading) View.VISIBLE else View.GONE
                    binding.btnAuthSubmit.isEnabled = !state.isLoading

                    binding.tvBackendStatus.text = state.backendStatusText
                    binding.tvBackendStatus.setTextColor(
                        ContextCompat.getColor(
                            this@AuthActivity,
                            if (state.isBackendHealthy) R.color.success else R.color.warning
                        )
                    )

                    if (state.jobRoles.isNotEmpty() && !rolesAppliedFromApi) {
                        rolesAppliedFromApi = true
                        roleSlugs = state.jobRoles.map { it.slug }
                        binding.spinnerTargetRole.adapter = ArrayAdapter(
                            this@AuthActivity,
                            android.R.layout.simple_spinner_dropdown_item,
                            state.jobRoles.map { it.title }
                        )
                    }

                    if (!state.error.isNullOrBlank()) {
                        binding.tvAuthError.visibility = View.VISIBLE
                        binding.tvAuthError.text = state.error
                    } else {
                        binding.tvAuthError.visibility = View.GONE
                    }

                    if (state.authSuccess != null) {
                        Toast.makeText(
                            this@AuthActivity,
                            "Welcome, ${state.authSuccess.user.fullName}!",
                            Toast.LENGTH_SHORT
                        ).show()
                        startActivity(Intent(this@AuthActivity, MainActivity::class.java))
                        finish()
                    }
                }
            }
        }
    }
}
