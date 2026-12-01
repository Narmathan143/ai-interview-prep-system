package com.aiinterview.app.ui.main

import android.content.Intent
import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import androidx.fragment.app.Fragment
import com.aiinterview.app.InterviewApp
import com.aiinterview.app.R
import com.aiinterview.app.databinding.ActivityMainBinding
import com.aiinterview.app.ui.auth.AuthActivity

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val repo = (application as InterviewApp).repository
        if (!repo.isLoggedIn()) {
            redirectToAuth()
            return
        }

        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.bottomNavigation.setOnItemSelectedListener { item ->
            when (item.itemId) {
                R.id.nav_dashboard -> {
                    binding.toolbarMain.title = getString(R.string.app_name)
                    showFragment(DashboardFragment())
                    true
                }
                R.id.nav_practice -> {
                    binding.toolbarMain.title = "Start Interview"
                    showFragment(SetupFragment())
                    true
                }
                R.id.nav_history -> {
                    binding.toolbarMain.title = "Interview History"
                    showFragment(HistoryFragment())
                    true
                }
                R.id.nav_profile -> {
                    binding.toolbarMain.title = "Student Profile"
                    showFragment(ProfileFragment())
                    true
                }
                else -> false
            }
        }

        if (savedInstanceState == null) {
            binding.bottomNavigation.selectedItemId = R.id.nav_dashboard
        }
    }

    fun navigateToTab(menuItemId: Int) {
        binding.bottomNavigation.selectedItemId = menuItemId
    }

    fun redirectToAuth() {
        (application as InterviewApp).repository.logout()
        val intent = Intent(this, AuthActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
        }
        startActivity(intent)
        finish()
    }

    private fun showFragment(fragment: Fragment) {
        supportFragmentManager.beginTransaction()
            .replace(R.id.fragmentContainer, fragment)
            .commit()
    }
}
