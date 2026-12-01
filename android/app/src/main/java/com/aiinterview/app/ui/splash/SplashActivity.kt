package com.aiinterview.app.ui.splash

import android.content.Intent
import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.aiinterview.app.InterviewApp
import com.aiinterview.app.data.remote.ApiResult
import com.aiinterview.app.databinding.ActivitySplashBinding
import com.aiinterview.app.ui.auth.AuthActivity
import com.aiinterview.app.ui.main.MainActivity
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

class SplashActivity : AppCompatActivity() {

    private lateinit var binding: ActivitySplashBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivitySplashBinding.inflate(layoutInflater)
        setContentView(binding.root)

        val repo = (application as InterviewApp).repository

        lifecycleScope.launch {
            delay(650)
            if (repo.isLoggedIn()) {
                binding.tvSplashStatus.text = "Verifying student session..."
                when (repo.getProfile()) {
                    is ApiResult.Success -> openMain()
                    is ApiResult.Error -> {
                        if (repo.isLoggedIn()) {
                            // Keep user logged in if backend is momentarily unreachable; MainActivity will show real error
                            openMain()
                        } else {
                            openAuth()
                        }
                    }
                }
            } else {
                openAuth()
            }
        }
    }

    private fun openMain() {
        startActivity(Intent(this, MainActivity::class.java))
        finish()
    }

    private fun openAuth() {
        startActivity(Intent(this, AuthActivity::class.java))
        finish()
    }
}
