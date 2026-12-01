package com.aiinterview.app

import android.app.Application
import com.aiinterview.app.data.local.SessionManager
import com.aiinterview.app.data.remote.RetrofitClient
import com.aiinterview.app.data.repository.InterviewRepository

class InterviewApp : Application() {

    lateinit var sessionManager: SessionManager
        private set

    lateinit var repository: InterviewRepository
        private set

    override fun onCreate() {
        super.onCreate()
        sessionManager = SessionManager(this)
        val apiService = RetrofitClient.create(
            baseUrl = BuildConfig.API_BASE_URL,
            tokenProvider = { sessionManager.getToken() }
        )
        repository = InterviewRepository(apiService, sessionManager)
    }
}
