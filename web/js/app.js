import {
  api,
  clearSession,
  getStoredToken,
  setSession,
  setUnauthorizedHandler,
} from './api.js';
import {
  BrowserSpeechRecognizer,
  computeSpeechMetrics,
  getAvailableVoices,
  getVoiceCapabilities,
  speakText,
  stopSpeaking,
} from './speech.js';
import {
  clearElement,
  createEl,
  formatDate,
  formatReadinessLabel,
  formatTimer,
  getScoreBadgeClass,
  populateBulletList,
  setButtonLoading,
  showToast,
} from './ui.js';

const state = {
  user: null,
  stats: null,
  jobRoles: [],
  selectedRoleSlug: 'full-stack-developer',
  activeView: 'dashboard',
  historyPage: 1,
  historyStatus: '',
  session: {
    interview: null,
    questions: [],
    currentIndex: 0,
    answersByQuestionId: new Map(),
    draftsByQuestionId: new Map(),
    usedVoiceForCurrent: false,
    questionStartedAtMs: null,
    timerIntervalId: null,
  },
};

const els = {
  systemBanner: document.getElementById('system-banner'),
  systemBannerText: document.getElementById('system-banner-text'),
  systemBannerRetry: document.getElementById('system-banner-retry'),

  authView: document.getElementById('auth-view'),
  authHealthPill: document.getElementById('auth-health-pill'),
  authVoicePill: document.getElementById('auth-voice-pill'),
  authError: document.getElementById('auth-error'),
  tabLogin: document.getElementById('tab-login'),
  tabRegister: document.getElementById('tab-register'),
  loginForm: document.getElementById('login-form'),
  registerForm: document.getElementById('register-form'),
  loginSubmitBtn: document.getElementById('login-submit-btn'),
  registerSubmitBtn: document.getElementById('register-submit-btn'),
  registerRoleSelect: document.getElementById('register-role'),

  appShell: document.getElementById('app-shell'),
  mobileNavToggle: document.getElementById('mobile-nav-toggle'),
  mainNav: document.getElementById('main-nav'),
  navLinks: Array.from(document.querySelectorAll('.nav-link')),
  navUserName: document.getElementById('nav-user-name'),
  logoutBtn: document.getElementById('logout-btn'),
  brandHomeLink: document.getElementById('brand-home-link'),

  views: {
    dashboard: document.getElementById('view-dashboard'),
    setup: document.getElementById('view-setup'),
    interview: document.getElementById('view-interview'),
    report: document.getElementById('view-report'),
    history: document.getElementById('view-history'),
    profile: document.getElementById('view-profile'),
  },

  // Dashboard
  dashboardGreeting: document.getElementById('dashboard-greeting'),
  dashboardSubtitle: document.getElementById('dashboard-subtitle'),
  dashStartBtn: document.getElementById('dash-start-btn'),
  dashBrowseRolesBtn: document.getElementById('dash-browse-roles-btn'),
  dashViewHistoryBtn: document.getElementById('dash-view-history-btn'),
  statTotalInterviews: document.getElementById('stat-total-interviews'),
  statCompletedInterviews: document.getElementById('stat-completed-interviews'),
  statAvgScore: document.getElementById('stat-avg-score'),
  statVoiceStatus: document.getElementById('stat-voice-status'),
  statVoiceDetail: document.getElementById('stat-voice-detail'),
  dashboardRolesList: document.getElementById('dashboard-roles-list'),
  dashboardRecentList: document.getElementById('dashboard-recent-list'),

  // Setup
  roleSearchInput: document.getElementById('role-search-input'),
  setupRolesGrid: document.getElementById('setup-roles-grid'),
  selectedRoleTitle: document.getElementById('selected-role-title'),
  selectedRoleDesc: document.getElementById('selected-role-desc'),
  startInterviewForm: document.getElementById('start-interview-form'),
  setupDifficulty: document.getElementById('setup-difficulty'),
  setupType: document.getElementById('setup-type'),
  setupCount: document.getElementById('setup-count'),
  setupMode: document.getElementById('setup-mode'),
  launchInterviewBtn: document.getElementById('launch-interview-btn'),

  // Interview Room
  activeRoleBadge: document.getElementById('active-role-badge'),
  activeDifficultyBadge: document.getElementById('active-difficulty-badge'),
  activeProgressText: document.getElementById('active-progress-text'),
  questionTimer: document.getElementById('question-timer'),
  exitInterviewBtn: document.getElementById('exit-interview-btn'),
  interviewProgressFill: document.getElementById('interview-progress-fill'),
  questionTopicBadge: document.getElementById('question-topic-badge'),
  questionCategoryBadge: document.getElementById('question-category-badge'),
  btnSpeakQuestion: document.getElementById('btn-speak-question'),
  btnStopTts: document.getElementById('btn-stop-tts'),
  questionPromptText: document.getElementById('question-prompt-text'),
  autoSpeakToggle: document.getElementById('auto-speak-toggle'),
  ttsVoiceSelect: document.getElementById('tts-voice-select'),
  ttsRateSelect: document.getElementById('tts-rate-select'),
  btnToggleMic: document.getElementById('btn-toggle-mic'),
  micStatusBadge: document.getElementById('mic-status-badge'),
  sttFallbackNotice: document.getElementById('stt-fallback-notice'),
  interimTranscript: document.getElementById('interim-transcript'),
  answerTextarea: document.getElementById('answer-textarea'),
  metricWords: document.getElementById('metric-words'),
  metricFillers: document.getElementById('metric-fillers'),
  metricWpm: document.getElementById('metric-wpm'),
  metricMode: document.getElementById('metric-mode'),
  btnClearAnswer: document.getElementById('btn-clear-answer'),
  btnPrevQuestion: document.getElementById('btn-prev-question'),
  btnSubmitAnswer: document.getElementById('btn-submit-answer'),
  btnNextQuestion: document.getElementById('btn-next-question'),
  questionNavList: document.getElementById('question-nav-list'),
  answeredCountSummary: document.getElementById('answered-count-summary'),
  btnFinishInterview: document.getElementById('btn-finish-interview'),

  // Live Evaluation
  instantEvalCard: document.getElementById('instant-eval-card'),
  evalOverallBadge: document.getElementById('eval-overall-badge'),
  evalScoreTech: document.getElementById('eval-score-tech'),
  evalScoreRel: document.getElementById('eval-score-rel'),
  evalScoreClar: document.getElementById('eval-score-clar'),
  evalScoreProb: document.getElementById('eval-score-prob'),
  evalFeedbackText: document.getElementById('eval-feedback-text'),
  evalStrengthsList: document.getElementById('eval-strengths-list'),
  evalWeaknessesList: document.getElementById('eval-weaknesses-list'),
  evalMissingKeywords: document.getElementById('eval-missing-keywords'),
  evalSuggestionsList: document.getElementById('eval-suggestions-list'),
  evalImprovedAnswer: document.getElementById('eval-improved-answer'),

  // Report
  reportTitle: document.getElementById('report-title'),
  reportSubtitle: document.getElementById('report-subtitle'),
  reportHistoryBtn: document.getElementById('report-history-btn'),
  reportNewBtn: document.getElementById('report-new-btn'),
  reportOverallScore: document.getElementById('report-overall-score'),
  reportReadinessBadge: document.getElementById('report-readiness-badge'),
  reportQuestionsRatio: document.getElementById('report-questions-ratio'),
  reportCategoryBars: document.getElementById('report-category-bars'),
  reportVoiceSummary: document.getElementById('report-voice-summary'),
  reportSummaryText: document.getElementById('report-summary-text'),
  reportStrengthsList: document.getElementById('report-strengths-list'),
  reportWeaknessesList: document.getElementById('report-weaknesses-list'),
  reportSuggestionsList: document.getElementById('report-suggestions-list'),
  reportBreakdownList: document.getElementById('report-breakdown-list'),

  // History
  historyStatusFilter: document.getElementById('history-status-filter'),
  historyRefreshBtn: document.getElementById('history-refresh-btn'),
  historyList: document.getElementById('history-list'),
  historyPagination: document.getElementById('history-pagination'),
  historyPrevBtn: document.getElementById('history-prev-btn'),
  historyNextBtn: document.getElementById('history-next-btn'),
  historyPageInfo: document.getElementById('history-page-info'),

  // Profile
  profileForm: document.getElementById('profile-form'),
  profileName: document.getElementById('profile-name'),
  profileEmail: document.getElementById('profile-email'),
  profileTargetRole: document.getElementById('profile-target-role'),
  profileExperience: document.getElementById('profile-experience'),
  profileDegree: document.getElementById('profile-degree'),
  profileInstitution: document.getElementById('profile-institution'),
  profileGradYear: document.getElementById('profile-grad-year'),
  profileMode: document.getElementById('profile-mode'),
  profileSkills: document.getElementById('profile-skills'),
  profileBio: document.getElementById('profile-bio'),
  profileSaveBtn: document.getElementById('profile-save-btn'),
};

// ==================== SPEECH RECOGNIZER INSTANCE ====================
const recognizer = new BrowserSpeechRecognizer({
  onStart: () => {
    state.session.usedVoiceForCurrent = true;
    els.btnToggleMic.textContent = '⏹ Stop Voice Recording';
    els.btnToggleMic.classList.add('recording');
    els.micStatusBadge.textContent = 'Listening...';
    els.micStatusBadge.className = 'status-pill status-ok';
    updateLiveAnswerMetrics();
  },
  onStop: () => {
    els.btnToggleMic.textContent = '🎙 Start Voice Answer';
    els.btnToggleMic.classList.remove('recording');
    els.micStatusBadge.textContent = 'Mic idle';
    els.micStatusBadge.className = 'status-pill status-neutral';
    els.interimTranscript.classList.add('hidden');
    els.interimTranscript.textContent = '';
    updateLiveAnswerMetrics();
  },
  onFinalChunk: (chunk) => {
    const current = els.answerTextarea.value.trim();
    els.answerTextarea.value = current ? `${current} ${chunk}` : chunk;
    saveCurrentDraft();
    updateLiveAnswerMetrics();
  },
  onInterim: (interimText) => {
    if (interimText) {
      els.interimTranscript.textContent = `Listening: ${interimText}`;
      els.interimTranscript.classList.remove('hidden');
    } else {
      els.interimTranscript.classList.add('hidden');
      els.interimTranscript.textContent = '';
    }
  },
  onError: (msg) => {
    els.sttFallbackNotice.textContent = msg;
    els.sttFallbackNotice.classList.remove('hidden');
    showToast(msg, 'warning', 4500);
  },
});

// ==================== HEALTH & VOICE CAPABILITIES ====================
const checkBackendHealth = async () => {
  try {
    const res = await api.getHealth();
    const dbStatus = res?.services?.database?.status || 'disconnected';
    const authConfigured = Boolean(res?.services?.auth?.configured);

    if (res.status === 'ok') {
      els.systemBanner.classList.add('hidden');
      els.authHealthPill.textContent = 'Backend & MongoDB: Connected';
      els.authHealthPill.className = 'status-pill status-ok';
    } else {
      const missing = [];
      if (dbStatus !== 'connected') missing.push('database offline');
      if (!authConfigured) missing.push('authentication setup pending');
      const isLocalDev =
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.protocol === 'file:';
      const bannerMsg = isLocalDev
        ? `Backend is running in degraded mode (${missing.join(', ')}). Check your server environment configuration.`
        : 'Service is temporarily initializing. Please retry in a few seconds.';
      els.systemBannerText.textContent = bannerMsg;
      els.systemBanner.classList.remove('hidden');
      els.authHealthPill.textContent = isLocalDev
        ? `Backend Degraded (${missing[0] || 'Config needed'})`
        : 'Service Initializing...';
      els.authHealthPill.className = 'status-pill status-warn';
    }
  } catch (err) {
    els.systemBannerText.textContent = err.message;
    els.systemBanner.classList.remove('hidden');
    els.authHealthPill.textContent = 'Backend Unreachable';
    els.authHealthPill.className = 'status-pill status-error';
  }
};

const renderVoiceCapabilities = () => {
  const { ttsSupported, sttSupported } = getVoiceCapabilities();

  if (ttsSupported && sttSupported) {
    els.authVoicePill.textContent = 'Voice: TTS + Mic Recognition Ready';
    els.authVoicePill.className = 'status-pill status-ok';
    els.statVoiceStatus.textContent = 'Full Voice';
    els.statVoiceDetail.textContent = 'TTS & Speech Recognition supported';
  } else if (ttsSupported) {
    els.authVoicePill.textContent = 'Voice: TTS Ready (Manual Answer Fallback)';
    els.authVoicePill.className = 'status-pill status-warn';
    els.statVoiceStatus.textContent = 'TTS Only';
    els.statVoiceDetail.textContent = 'Manual typing enabled for answers';
  } else {
    els.authVoicePill.textContent = 'Voice: Text Fallback Mode';
    els.authVoicePill.className = 'status-pill status-neutral';
    els.statVoiceStatus.textContent = 'Text Mode';
    els.statVoiceDetail.textContent = 'Browser lacks Web Speech API';
  }

  if (!sttSupported) {
    els.btnToggleMic.disabled = true;
    els.sttFallbackNotice.textContent =
      'Speech Recognition is not supported in this browser (Chrome or Edge recommended). Manual answer input below is fully enabled.';
    els.sttFallbackNotice.classList.remove('hidden');
  }

  populateTtsVoices();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = populateTtsVoices;
  }
};

const populateTtsVoices = () => {
  const voices = getAvailableVoices();
  clearElement(els.ttsVoiceSelect);

  if (voices.length === 0) {
    const opt = createEl('option', { text: 'Default Browser Voice', attrs: { value: '' } });
    els.ttsVoiceSelect.appendChild(opt);
    return;
  }

  voices.forEach((voice) => {
    const opt = createEl('option', {
      text: `${voice.name} (${voice.lang})`,
      attrs: { value: voice.voiceURI },
    });
    if (voice.default) opt.selected = true;
    els.ttsVoiceSelect.appendChild(opt);
  });
};

// ==================== VIEW ROUTING ====================
const showAuthScreen = () => {
  stopActiveInterviewMedia();
  els.appShell.classList.add('hidden');
  els.authView.classList.remove('hidden');
};

const showAppShell = () => {
  els.authView.classList.add('hidden');
  els.appShell.classList.remove('hidden');
  els.navUserName.textContent = state.user?.fullName || '';
};

const switchView = async (viewName) => {
  if (state.activeView === 'interview' && viewName !== 'interview') {
    stopActiveInterviewMedia();
  }

  state.activeView = viewName;
  Object.entries(els.views).forEach(([key, section]) => {
    section.classList.toggle('hidden', key !== viewName);
  });

  els.navLinks.forEach((link) => {
    link.classList.toggle('active', link.dataset.view === viewName);
  });
  els.mainNav.classList.remove('open');

  if (viewName === 'dashboard') {
    await refreshDashboard();
  } else if (viewName === 'setup') {
    renderSetupRoles(els.roleSearchInput.value);
  } else if (viewName === 'history') {
    await loadInterviewHistory(1);
  } else if (viewName === 'profile') {
    populateProfileForm();
  }
};

// ==================== AUTHENTICATION ====================
const setAuthTab = (mode) => {
  const isLogin = mode === 'login';
  els.tabLogin.classList.toggle('active', isLogin);
  els.tabLogin.setAttribute('aria-selected', String(isLogin));
  els.tabRegister.classList.toggle('active', !isLogin);
  els.tabRegister.setAttribute('aria-selected', String(!isLogin));
  els.loginForm.classList.toggle('hidden', !isLogin);
  els.registerForm.classList.toggle('hidden', isLogin);
  els.authError.classList.add('hidden');
};

const showAuthError = (err) => {
  let msg = err.message || 'Authentication failed.';
  if (Array.isArray(err.details) && err.details.length > 0) {
    msg = `${msg} ${err.details.map((d) => d.message).join(' ')}`;
  }
  els.authError.textContent = msg;
  els.authError.classList.remove('hidden');
};

const handleLoginSubmit = async (event) => {
  event.preventDefault();
  els.authError.classList.add('hidden');

  const email = els.loginForm.email.value.trim();
  const password = els.loginForm.password.value;
  if (!email || !password) {
    showAuthError(new Error('Please enter both your email address and password.'));
    return;
  }

  setButtonLoading(els.loginSubmitBtn, true, 'Signing in...');
  try {
    const res = await api.login({ email, password });
    setSession(res.data.token, res.data.user);
    state.user = res.data.user;
    els.loginForm.reset();
    showAppShell();
    showToast(`Welcome back, ${state.user.fullName}!`, 'success');
    await switchView('dashboard');
  } catch (err) {
    showAuthError(err);
  } finally {
    setButtonLoading(els.loginSubmitBtn, false);
  }
};

const handleRegisterSubmit = async (event) => {
  event.preventDefault();
  els.authError.classList.add('hidden');

  const payload = {
    fullName: els.registerForm.fullName.value.trim(),
    email: els.registerForm.email.value.trim(),
    password: els.registerForm.password.value,
    targetRole: els.registerForm.targetRole.value,
    experienceLevel: els.registerForm.experienceLevel.value,
  };

  if (payload.fullName.length < 2) {
    showAuthError(new Error('Full name must be at least 2 characters.'));
    return;
  }
  if (payload.password.length < 8) {
    showAuthError(new Error('Password must be at least 8 characters and include letters and numbers.'));
    return;
  }

  setButtonLoading(els.registerSubmitBtn, true, 'Creating account...');
  try {
    const res = await api.register(payload);
    setSession(res.data.token, res.data.user);
    state.user = res.data.user;
    els.registerForm.reset();
    showAppShell();
    showToast('Account created successfully!', 'success');
    await switchView('dashboard');
  } catch (err) {
    showAuthError(err);
  } finally {
    setButtonLoading(els.registerSubmitBtn, false);
  }
};

const handleLogout = () => {
  clearSession();
  state.user = null;
  state.stats = null;
  showAuthScreen();
  showToast('Signed out successfully.', 'info');
};

// ==================== JOB ROLES ====================
const loadJobRoles = async () => {
  try {
    const res = await api.getJobRoles();
    state.jobRoles = res.data?.jobRoles || [];
    populateRoleDropdowns();
    if (state.jobRoles.length > 0 && !state.jobRoles.some((r) => r.slug === state.selectedRoleSlug)) {
      state.selectedRoleSlug = state.jobRoles[0].slug;
    }
  } catch (err) {
    showToast(`Unable to load job roles: ${err.message}`, 'error');
  }
};

const populateRoleDropdowns = () => {
  const selects = [els.registerRoleSelect, els.profileTargetRole];
  selects.forEach((selectEl) => {
    if (!selectEl) return;
    clearElement(selectEl);
    state.jobRoles.forEach((role) => {
      selectEl.appendChild(createEl('option', { text: role.title, attrs: { value: role.slug } }));
    });
  });
};

// ==================== DASHBOARD ====================
const refreshDashboard = async () => {
  try {
    const [profileRes, historyRes] = await Promise.all([
      api.getProfile(),
      api.getInterviewHistory({ page: 1, limit: 5 }),
    ]);

    state.user = profileRes.data.user;
    state.stats = profileRes.data.stats;
    setSession(null, state.user);

    els.navUserName.textContent = state.user.fullName;
    els.dashboardGreeting.textContent = `Welcome, ${state.user.fullName}`;
    const roleMatch = state.jobRoles.find((r) => r.slug === state.user.targetRole);
    els.dashboardSubtitle.textContent = `Target track: ${roleMatch ? roleMatch.title : state.user.targetRole} • Level: ${state.user.experienceLevel}`;

    els.statTotalInterviews.textContent = String(state.stats.totalInterviews ?? 0);
    els.statCompletedInterviews.textContent = String(state.stats.completedInterviews ?? 0);
    els.statAvgScore.textContent =
      state.stats.recentAverageScore !== null && state.stats.recentAverageScore !== undefined
        ? `${state.stats.recentAverageScore}%`
        : '—';

    renderDashboardQuickRoles();
    renderDashboardRecent(historyRes.data.interviews || []);
  } catch (err) {
    showToast(`Failed to refresh dashboard: ${err.message}`, 'error');
  }
};

const renderDashboardQuickRoles = () => {
  clearElement(els.dashboardRolesList);
  const featured = state.jobRoles.slice(0, 4);

  featured.forEach((role) => {
    const card = createEl('div', { className: 'quick-role-card' });
    const top = createEl('div');
    top.appendChild(createEl('h3', { text: role.title }));

    const tags = createEl('div', { className: 'skill-tags' });
    role.skills.slice(0, 4).forEach((skill) => {
      tags.appendChild(createEl('span', { className: 'skill-tag', text: skill }));
    });
    top.appendChild(tags);

    const btn = createEl('button', {
      className: 'btn btn-xs btn-secondary',
      text: 'Practice Role →',
      attrs: { type: 'button' },
    });
    btn.addEventListener('click', () => {
      state.selectedRoleSlug = role.slug;
      switchView('setup');
    });

    card.appendChild(top);
    card.appendChild(btn);
    els.dashboardRolesList.appendChild(card);
  });
};

const renderDashboardRecent = (interviews) => {
  clearElement(els.dashboardRecentList);

  if (interviews.length === 0) {
    els.dashboardRecentList.appendChild(
      createEl('p', {
        className: 'muted small',
        text: 'No mock interviews yet. Click "Start Mock Interview" to begin practicing.',
      })
    );
    return;
  }

  interviews.forEach((item) => {
    const row = createEl('div', { className: 'recent-item' });
    const info = createEl('div');
    info.appendChild(createEl('div', { className: 'recent-item-title', text: item.jobRoleTitle }));
    info.appendChild(
      createEl('div', {
        className: 'small muted',
        text: `${item.difficulty.toUpperCase()} • ${item.mode.toUpperCase()} • ${formatDate(item.createdAt)}`,
      })
    );

    const right = createEl('div', { className: 'history-row-actions' });
    if (item.status === 'completed' && item.overallScore !== null) {
      right.appendChild(
        createEl('span', {
          className: `badge ${getScoreBadgeClass(item.overallScore)}`,
          text: `${item.overallScore}/100`,
        })
      );
      const viewBtn = createEl('button', {
        className: 'btn btn-xs btn-outline',
        text: 'Report',
        attrs: { type: 'button' },
      });
      viewBtn.addEventListener('click', () => openInterviewReport(item.id));
      right.appendChild(viewBtn);
    } else {
      right.appendChild(createEl('span', { className: 'badge badge-warning', text: 'In Progress' }));
      const resumeBtn = createEl('button', {
        className: 'btn btn-xs btn-secondary',
        text: 'Resume',
        attrs: { type: 'button' },
      });
      resumeBtn.addEventListener('click', () => resumeInterviewSession(item.id));
      right.appendChild(resumeBtn);
    }

    row.appendChild(info);
    row.appendChild(right);
    els.dashboardRecentList.appendChild(row);
  });
};

// ==================== INTERVIEW SETUP ====================
const renderSetupRoles = (searchQuery = '') => {
  clearElement(els.setupRolesGrid);
  const query = String(searchQuery || '').trim().toLowerCase();

  const filtered = state.jobRoles.filter((role) => {
    if (!query) return true;
    return (
      role.title.toLowerCase().includes(query) ||
      role.category.toLowerCase().includes(query) ||
      role.skills.some((s) => s.toLowerCase().includes(query))
    );
  });

  if (filtered.length === 0) {
    els.setupRolesGrid.appendChild(
      createEl('p', { className: 'muted', text: 'No matching job roles found.' })
    );
    return;
  }

  filtered.forEach((role) => {
    const btn = createEl('button', {
      className: `role-option-card ${role.slug === state.selectedRoleSlug ? 'selected' : ''}`,
      attrs: { type: 'button' },
    });

    btn.appendChild(createEl('h3', { text: role.title }));
    btn.appendChild(createEl('p', { text: role.description }));

    const tags = createEl('div', { className: 'skill-tags' });
    role.skills.slice(0, 5).forEach((s) => {
      tags.appendChild(createEl('span', { className: 'skill-tag', text: s }));
    });
    btn.appendChild(tags);

    btn.addEventListener('click', () => {
      state.selectedRoleSlug = role.slug;
      renderSetupRoles(els.roleSearchInput.value);
      updateSelectedRolePreview();
    });

    els.setupRolesGrid.appendChild(btn);
  });

  updateSelectedRolePreview();
};

const updateSelectedRolePreview = () => {
  const role = state.jobRoles.find((r) => r.slug === state.selectedRoleSlug) || state.jobRoles[0];
  if (!role) return;
  state.selectedRoleSlug = role.slug;
  els.selectedRoleTitle.textContent = role.title;
  els.selectedRoleDesc.textContent = `${role.category} • Core skills: ${role.skills.join(', ')}`;
};

const handleStartInterview = async (event) => {
  event.preventDefault();
  setButtonLoading(els.launchInterviewBtn, true, 'Creating session...');

  try {
    const totalQuestions = Number.parseInt(els.setupCount.value, 10) || 5;
    const startRes = await api.startInterview({
      jobRoleSlug: state.selectedRoleSlug,
      difficulty: els.setupDifficulty.value,
      interviewType: els.setupType.value,
      totalQuestions,
      mode: els.setupMode.value,
      clientPlatform: 'web',
    });

    const interview = startRes.data.interview;
    const questionsRes = await api.generateQuestions(interview.id, { count: totalQuestions });

    initializeInterviewRoom({
      interview,
      questions: questionsRes.data.questions || [],
      answers: [],
    });

    showToast('Mock interview started with predefined role questions.', 'success');
  } catch (err) {
    showToast(`Could not start interview: ${err.message}`, 'error', 4500);
  } finally {
    setButtonLoading(els.launchInterviewBtn, false);
  }
};

const resumeInterviewSession = async (interviewId) => {
  try {
    const detailsRes = await api.getInterviewDetails(interviewId);
    const { interview, questions, answers } = detailsRes.data;

    let sessionQuestions = questions;
    if (!sessionQuestions || sessionQuestions.length === 0) {
      const genRes = await api.generateQuestions(interview.id, { count: interview.totalQuestions || 5 });
      sessionQuestions = genRes.data.questions || [];
    }

    initializeInterviewRoom({ interview, questions: sessionQuestions, answers: answers || [] });
    showToast('Resumed your interview session.', 'info');
  } catch (err) {
    showToast(`Unable to resume interview: ${err.message}`, 'error');
  }
};

// ==================== ACTIVE INTERVIEW ROOM ====================
const stopActiveInterviewMedia = () => {
  stopSpeaking();
  recognizer.stop();
  els.btnStopTts.classList.add('hidden');
  if (state.session.timerIntervalId) {
    window.clearInterval(state.session.timerIntervalId);
    state.session.timerIntervalId = null;
  }
};

const initializeInterviewRoom = ({ interview, questions, answers }) => {
  stopActiveInterviewMedia();

  state.session.interview = interview;
  state.session.questions = questions;
  state.session.currentIndex = 0;
  state.session.answersByQuestionId = new Map();
  state.session.draftsByQuestionId = new Map();

  answers.forEach((ans) => {
    state.session.answersByQuestionId.set(ans.question, ans);
    state.session.draftsByQuestionId.set(ans.question, ans.answerText || '');
  });

  els.activeRoleBadge.textContent = interview.jobRoleTitle;
  els.activeDifficultyBadge.textContent = interview.difficulty.toUpperCase();
  els.autoSpeakToggle.checked = interview.mode === 'voice' && getVoiceCapabilities().ttsSupported;

  switchView('interview');
  renderQuestionNav();
  loadQuestionAtIndex(0);
};

const startQuestionTimer = () => {
  if (state.session.timerIntervalId) {
    window.clearInterval(state.session.timerIntervalId);
  }
  state.session.questionStartedAtMs = Date.now();
  els.questionTimer.textContent = '00:00';

  state.session.timerIntervalId = window.setInterval(() => {
    const elapsed = Math.floor((Date.now() - state.session.questionStartedAtMs) / 1000);
    els.questionTimer.textContent = formatTimer(elapsed);
  }, 1000);
};

const saveCurrentDraft = () => {
  const currentQuestion = state.session.questions[state.session.currentIndex];
  if (currentQuestion) {
    state.session.draftsByQuestionId.set(currentQuestion.id, els.answerTextarea.value);
  }
};

const loadQuestionAtIndex = (index) => {
  const questions = state.session.questions;
  if (!questions || questions.length === 0) return;

  stopSpeaking();
  recognizer.stop();
  recognizer.resetDuration();
  els.btnStopTts.classList.add('hidden');

  state.session.currentIndex = Math.max(0, Math.min(index, questions.length - 1));
  state.session.usedVoiceForCurrent = false;

  const q = questions[state.session.currentIndex];
  const savedAnswer = state.session.answersByQuestionId.get(q.id);
  const draft = state.session.draftsByQuestionId.get(q.id) ?? '';

  els.activeProgressText.textContent = `Question ${state.session.currentIndex + 1} of ${questions.length}`;
  els.interviewProgressFill.style.width = `${Math.round(((state.session.currentIndex + 1) / questions.length) * 100)}%`;
  els.questionTopicBadge.textContent = q.topic || 'Interview Topic';
  els.questionCategoryBadge.textContent = (q.category || 'technical').replace('_', ' ').toUpperCase();
  els.questionPromptText.textContent = q.prompt;

  els.answerTextarea.value = draft;
  els.btnPrevQuestion.disabled = state.session.currentIndex === 0;
  els.btnNextQuestion.disabled = state.session.currentIndex === questions.length - 1;

  if (savedAnswer?.evaluation?.isEvaluated) {
    renderInstantEvaluation(savedAnswer.evaluation);
  } else {
    els.instantEvalCard.classList.add('hidden');
  }

  startQuestionTimer();
  updateLiveAnswerMetrics();
  renderQuestionNav();

  if (els.autoSpeakToggle.checked && getVoiceCapabilities().ttsSupported) {
    speakCurrentQuestion();
  }
};

const speakCurrentQuestion = () => {
  const q = state.session.questions[state.session.currentIndex];
  if (!q) return;

  speakText(q.prompt, {
    voiceURI: els.ttsVoiceSelect.value,
    rate: Number(els.ttsRateSelect.value) || 1.0,
    onStart: () => {
      els.btnStopTts.classList.remove('hidden');
      els.btnSpeakQuestion.textContent = '🔊 Speaking...';
    },
    onEnd: () => {
      els.btnStopTts.classList.add('hidden');
      els.btnSpeakQuestion.textContent = '🔊 Speak Question';
    },
    onError: (msg) => {
      els.btnStopTts.classList.add('hidden');
      els.btnSpeakQuestion.textContent = '🔊 Speak Question';
      if (msg !== 'interrupted' && msg !== 'canceled') {
        showToast(msg, 'warning');
      }
    },
  });
};

const updateLiveAnswerMetrics = () => {
  const text = els.answerTextarea.value;
  const spokenSec = recognizer.getSpokenDurationSec();
  const metrics = computeSpeechMetrics(text, spokenSec > 0 ? spokenSec : null);

  els.metricWords.textContent = `${metrics.wordCount} word${metrics.wordCount === 1 ? '' : 's'}`;
  els.metricFillers.textContent = `${metrics.fillerWordCount} filler word${metrics.fillerWordCount === 1 ? '' : 's'}`;
  els.metricWpm.textContent = metrics.wordsPerMinute ? `WPM: ${metrics.wordsPerMinute}` : 'WPM: —';
  els.metricMode.textContent = `Mode: ${state.session.usedVoiceForCurrent ? 'Voice + Edited' : 'Manual Text'}`;
};

const renderQuestionNav = () => {
  clearElement(els.questionNavList);
  const questions = state.session.questions;

  questions.forEach((q, idx) => {
    const saved = state.session.answersByQuestionId.get(q.id);
    const isAnswered = Boolean(saved);
    const isActive = idx === state.session.currentIndex;

    const btn = createEl('button', {
      className: `q-nav-btn ${isActive ? 'active' : ''} ${isAnswered ? 'answered' : ''}`,
      attrs: { type: 'button' },
    });

    btn.appendChild(createEl('span', { text: `Q${idx + 1}. ${q.topic || 'Question'}` }));
    if (saved?.evaluation?.isEvaluated) {
      btn.appendChild(createEl('span', { text: `${saved.evaluation.overallScore}%` }));
    } else if (isAnswered) {
      btn.appendChild(createEl('span', { text: 'Saved' }));
    } else {
      btn.appendChild(createEl('span', { text: '—' }));
    }

    btn.addEventListener('click', () => {
      saveCurrentDraft();
      loadQuestionAtIndex(idx);
    });

    els.questionNavList.appendChild(btn);
  });

  const answeredCount = state.session.answersByQuestionId.size;
  els.answeredCountSummary.textContent = `${answeredCount} of ${questions.length} answered`;
};

const renderInstantEvaluation = (evaluation) => {
  const overall = evaluation.overallScore ?? evaluation.scores?.overallScore ?? 0;
  const tech = evaluation.technicalKnowledge ?? evaluation.technicalAccuracy ?? evaluation.scores?.technicalKnowledge ?? 0;
  const rel = evaluation.relevance ?? evaluation.scores?.relevance ?? 0;
  const clar = evaluation.clarity ?? evaluation.communicationClarity ?? evaluation.scores?.clarity ?? 0;
  const prob = evaluation.problemSolving ?? evaluation.scores?.problemSolving ?? 0;

  els.evalOverallBadge.textContent = `${overall} / 100`;
  els.evalScoreTech.textContent = `${tech}`;
  els.evalScoreRel.textContent = `${rel}`;
  els.evalScoreClar.textContent = `${clar}`;
  els.evalScoreProb.textContent = `${prob}`;
  els.evalFeedbackText.textContent = evaluation.feedback || '';

  populateBulletList(els.evalStrengthsList, evaluation.strengths);
  populateBulletList(els.evalWeaknessesList, evaluation.weaknesses, 'No major weaknesses flagged.');
  if (els.evalMissingKeywords) {
    const missing = Array.isArray(evaluation.missingKeywords) ? evaluation.missingKeywords : [];
    els.evalMissingKeywords.textContent =
      missing.length > 0 ? missing.join(', ') : 'All core keywords covered.';
  }
  populateBulletList(
    els.evalSuggestionsList,
    evaluation.suggestions?.length ? evaluation.suggestions : evaluation.improvements
  );
  els.evalImprovedAnswer.textContent =
    evaluation.improvedAnswer || evaluation.idealAnswerSummary || 'No model answer available.';

  els.instantEvalCard.classList.remove('hidden');
};

const handleSubmitAndEvaluateAnswer = async () => {
  const interview = state.session.interview;
  const question = state.session.questions[state.session.currentIndex];
  if (!interview || !question) return;

  recognizer.stop();
  const answerText = els.answerTextarea.value.trim();

  if (!answerText) {
    showToast('Please speak or type your answer before submitting.', 'warning');
    return;
  }

  const elapsedSec = Math.max(1, Math.round((Date.now() - state.session.questionStartedAtMs) / 1000));
  const spokenDurationSec = recognizer.getSpokenDurationSec();
  const metrics = computeSpeechMetrics(answerText, spokenDurationSec > 0 ? spokenDurationSec : elapsedSec);

  setButtonLoading(els.btnSubmitAnswer, true, 'Saving & Evaluating...');

  try {
    const submitRes = await api.submitAnswer(interview.id, {
      questionId: question.id,
      answerText,
      inputMode: state.session.usedVoiceForCurrent ? 'voice' : 'text',
      responseTimeSec: elapsedSec,
      voiceMetadata: {
        durationSec: spokenDurationSec > 0 ? spokenDurationSec : null,
        wordsPerMinute: state.session.usedVoiceForCurrent ? metrics.wordsPerMinute : null,
        fillerWordCount: metrics.fillerWordCount,
      },
    });

    const savedAnswer = submitRes.data.answer;
    const evalRes = await api.evaluateAnswer(interview.id, savedAnswer.id);
    const evaluatedAnswer = evalRes.data.answer;

    state.session.answersByQuestionId.set(question.id, evaluatedAnswer);
    state.session.draftsByQuestionId.set(question.id, answerText);

    renderInstantEvaluation(evaluatedAnswer.evaluation);
    renderQuestionNav();
    showToast(`Answer saved & evaluated (${evaluatedAnswer.evaluation.overallScore}/100).`, 'success');
  } catch (err) {
    showToast(`Failed to submit answer: ${err.message}`, 'error', 4500);
  } finally {
    setButtonLoading(els.btnSubmitAnswer, false);
  }
};

const handleFinishInterview = async () => {
  const interview = state.session.interview;
  if (!interview) return;

  if (state.session.answersByQuestionId.size === 0) {
    showToast('Please submit at least one answer before finishing the interview.', 'warning');
    return;
  }

  stopActiveInterviewMedia();
  setButtonLoading(els.btnFinishInterview, true, 'Generating Report...');

  try {
    const evalRes = await api.evaluateInterview(interview.id);
    const { interview: completedInterview, report, answers } = evalRes.data;
    renderReportView({
      interview: completedInterview,
      report,
      answers: answers || [],
    });
    showToast('Interview completed and report saved to MongoDB!', 'success');
  } catch (err) {
    showToast(`Could not finalize report: ${err.message}`, 'error', 4500);
  } finally {
    setButtonLoading(els.btnFinishInterview, false);
  }
};

// ==================== REPORT VIEW ====================
const openInterviewReport = async (interviewId) => {
  try {
    const detailsRes = await api.getInterviewDetails(interviewId);
    const { interview, report, answers } = detailsRes.data;
    if (!report) {
      showToast('This interview has not been evaluated yet. Resuming session...', 'info');
      await resumeInterviewSession(interviewId);
      return;
    }
    renderReportView({ interview, report, answers: answers || [] });
  } catch (err) {
    showToast(`Unable to load interview report: ${err.message}`, 'error');
  }
};

const renderReportView = ({ interview, report, answers }) => {
  switchView('report');

  const roleTitle = interview?.jobRoleTitle || report.interview?.jobRoleTitle || 'Mock Interview';
  const difficulty = (interview?.difficulty || report.interview?.difficulty || '').toUpperCase();
  const mode = (interview?.mode || report.interview?.mode || '').toUpperCase();

  els.reportTitle.textContent = `${roleTitle} — Report`;
  els.reportSubtitle.textContent = `${difficulty} • ${mode} • Completed ${formatDate(report.generatedAt)}`;

  els.reportOverallScore.textContent = `${report.overallScore}`;
  els.reportReadinessBadge.textContent = formatReadinessLabel(report.readinessLevel);
  els.reportReadinessBadge.className = `badge ${getScoreBadgeClass(report.overallScore)}`;
  els.reportQuestionsRatio.textContent = `Answered ${report.questionsAnswered} of ${report.questionsTotal} questions`;

  // Category score bars
  clearElement(els.reportCategoryBars);
  const categories = [
    {
      label: 'Technical Knowledge',
      value: report.categoryScores?.technicalKnowledge ?? report.categoryScores?.technicalAccuracy ?? 0,
    },
    { label: 'Relevance', value: report.categoryScores?.relevance ?? 0 },
    {
      label: 'Clarity & Communication',
      value: report.categoryScores?.clarity ?? report.categoryScores?.communicationClarity ?? 0,
    },
    { label: 'Problem-Solving', value: report.categoryScores?.problemSolving ?? 0 },
    { label: 'Confidence', value: report.categoryScores?.confidence ?? 0 },
  ];

  categories.forEach((cat) => {
    const row = createEl('div', { className: 'score-bar-row' });
    const labels = createEl('div', { className: 'score-bar-labels' });
    labels.appendChild(createEl('span', { text: cat.label }));
    labels.appendChild(createEl('span', { text: `${cat.value} / 100` }));

    const bg = createEl('div', { className: 'score-bar-bg' });
    const fg = createEl('div', { className: 'score-bar-fg' });
    fg.style.width = `${Math.max(0, Math.min(100, cat.value))}%`;
    bg.appendChild(fg);

    row.appendChild(labels);
    row.appendChild(bg);
    els.reportCategoryBars.appendChild(row);
  });

  // Voice metrics strip (if present)
  const vs = report.voiceSummary;
  if (vs && (vs.averageDurationSec !== null || vs.averageWordsPerMinute !== null || vs.totalFillerWords !== null)) {
    clearElement(els.reportVoiceSummary);
    if (vs.averageDurationSec !== null) {
      els.reportVoiceSummary.appendChild(
        createEl('span', { text: `Avg Spoken Duration: ${vs.averageDurationSec}s` })
      );
    }
    if (vs.averageWordsPerMinute !== null) {
      els.reportVoiceSummary.appendChild(
        createEl('span', { text: `Avg Pace: ${vs.averageWordsPerMinute} WPM` })
      );
    }
    if (vs.totalFillerWords !== null) {
      els.reportVoiceSummary.appendChild(
        createEl('span', { text: `Total Filler Words: ${vs.totalFillerWords}` })
      );
    }
    els.reportVoiceSummary.classList.remove('hidden');
  } else {
    els.reportVoiceSummary.classList.add('hidden');
  }

  els.reportSummaryText.textContent = report.summary || '';
  populateBulletList(els.reportStrengthsList, report.strengths);
  populateBulletList(
    els.reportWeaknessesList,
    report.weaknesses?.length ? report.weaknesses : report.areasForImprovement
  );
  populateBulletList(
    els.reportSuggestionsList,
    report.suggestions?.length ? report.suggestions : report.recommendations
  );

  // Per-question breakdown
  clearElement(els.reportBreakdownList);
  const answerById = new Map(answers.map((a) => [a.id, a]));

  (report.questionBreakdown || []).forEach((item) => {
    const card = createEl('div', { className: 'breakdown-item' });
    const head = createEl('div', { className: 'breakdown-item-head' });

    head.appendChild(
      createEl('strong', { text: `Q${item.questionOrder}. ${item.prompt}` })
    );
    head.appendChild(
      createEl('span', {
        className: `badge ${item.score !== null ? getScoreBadgeClass(item.score) : 'badge-neutral'}`,
        text: item.score !== null ? `${item.score} / 100` : 'Skipped',
      })
    );
    card.appendChild(head);

    const linkedAnswer = item.answer ? answerById.get(item.answer) : null;
    if (linkedAnswer) {
      card.appendChild(
        createEl('p', {
          className: 'small muted',
          text: `Your Answer (${linkedAnswer.inputMode}): ${linkedAnswer.answerText}`,
        })
      );
    }

    if (item.feedback) {
      card.appendChild(createEl('p', { className: 'small', text: `Feedback: ${item.feedback}` }));
    }

    const improved = linkedAnswer?.evaluation?.improvedAnswer || linkedAnswer?.evaluation?.idealAnswerSummary;
    if (improved) {
      const details = createEl('details', { className: 'model-answer-details' });
      details.appendChild(createEl('summary', { text: 'View Sample Improved Answer' }));
      details.appendChild(createEl('p', { className: 'model-answer-text', text: improved }));
      card.appendChild(details);
    }

    els.reportBreakdownList.appendChild(card);
  });
};

// ==================== INTERVIEW HISTORY ====================
const loadInterviewHistory = async (page = 1) => {
  state.historyPage = page;
  clearElement(els.historyList);
  els.historyList.appendChild(createEl('p', { className: 'muted', text: 'Loading interview history...' }));

  try {
    const res = await api.getInterviewHistory({
      page,
      limit: 8,
      status: state.historyStatus,
    });

    const { interviews, pagination } = res.data;
    clearElement(els.historyList);

    if (!interviews || interviews.length === 0) {
      els.historyList.appendChild(
        createEl('p', {
          className: 'muted',
          text: 'No interview sessions found for the selected filter.',
        })
      );
      els.historyPagination.classList.add('hidden');
      return;
    }

    interviews.forEach((item) => {
      const row = createEl('div', { className: 'history-row' });

      const left = createEl('div');
      left.appendChild(createEl('strong', { text: item.jobRoleTitle }));

      const meta = createEl('div', { className: 'history-row-meta' });
      meta.appendChild(createEl('span', { className: 'badge badge-neutral', text: item.difficulty.toUpperCase() }));
      meta.appendChild(createEl('span', { className: 'badge badge-info', text: item.interviewType.toUpperCase() }));
      meta.appendChild(createEl('span', { className: 'badge badge-neutral', text: item.mode.toUpperCase() }));
      meta.appendChild(createEl('span', { className: 'small muted', text: formatDate(item.createdAt) }));
      left.appendChild(meta);

      const right = createEl('div', { className: 'history-row-actions' });
      if (item.status === 'completed') {
        const score = item.overallScore ?? item.report?.overallScore ?? 0;
        right.appendChild(
          createEl('span', {
            className: `badge ${getScoreBadgeClass(score)}`,
            text: `Score: ${score}/100`,
          })
        );
        const btn = createEl('button', {
          className: 'btn btn-sm btn-primary',
          text: 'View Report',
          attrs: { type: 'button' },
        });
        btn.addEventListener('click', () => openInterviewReport(item.id));
        right.appendChild(btn);
      } else {
        right.appendChild(createEl('span', { className: 'badge badge-warning', text: 'In Progress' }));
        const btn = createEl('button', {
          className: 'btn btn-sm btn-secondary',
          text: 'Resume Session',
          attrs: { type: 'button' },
        });
        btn.addEventListener('click', () => resumeInterviewSession(item.id));
        right.appendChild(btn);
      }

      row.appendChild(left);
      row.appendChild(right);
      els.historyList.appendChild(row);
    });

    if (pagination && pagination.totalPages > 1) {
      els.historyPagination.classList.remove('hidden');
      els.historyPageInfo.textContent = `Page ${pagination.page} of ${pagination.totalPages} (${pagination.total} total)`;
      els.historyPrevBtn.disabled = pagination.page <= 1;
      els.historyNextBtn.disabled = pagination.page >= pagination.totalPages;
    } else {
      els.historyPagination.classList.add('hidden');
    }
  } catch (err) {
    clearElement(els.historyList);
    els.historyList.appendChild(
      createEl('p', { className: 'alert alert-error', text: `Failed to load history: ${err.message}` })
    );
  }
};

// ==================== PROFILE ====================
const populateProfileForm = () => {
  if (!state.user) return;
  els.profileName.value = state.user.fullName || '';
  els.profileEmail.value = state.user.email || '';
  els.profileTargetRole.value = state.user.targetRole || 'full-stack-developer';
  els.profileExperience.value = state.user.experienceLevel || 'fresher';
  els.profileDegree.value = state.user.education?.degree || '';
  els.profileInstitution.value = state.user.education?.institution || '';
  els.profileGradYear.value = state.user.education?.graduationYear || '';
  els.profileMode.value = state.user.preferredMode || 'voice';
  els.profileSkills.value = Array.isArray(state.user.skills) ? state.user.skills.join(', ') : '';
  els.profileBio.value = state.user.bio || '';
};

const handleProfileSave = async (event) => {
  event.preventDefault();
  setButtonLoading(els.profileSaveBtn, true, 'Saving...');

  const skills = els.profileSkills.value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const gradYearRaw = els.profileGradYear.value.trim();

  try {
    const res = await api.updateProfile({
      fullName: els.profileName.value.trim(),
      targetRole: els.profileTargetRole.value,
      experienceLevel: els.profileExperience.value,
      preferredMode: els.profileMode.value,
      skills,
      bio: els.profileBio.value.trim(),
      education: {
        degree: els.profileDegree.value.trim(),
        institution: els.profileInstitution.value.trim(),
        graduationYear: gradYearRaw ? Number.parseInt(gradYearRaw, 10) : null,
      },
    });

    state.user = res.data.user;
    setSession(null, state.user);
    els.navUserName.textContent = state.user.fullName;
    showToast('Profile updated and saved to MongoDB.', 'success');
  } catch (err) {
    showToast(`Profile update failed: ${err.message}`, 'error');
  } finally {
    setButtonLoading(els.profileSaveBtn, false);
  }
};

// ==================== EVENT WIRING & BOOTSTRAP ====================
const bindEvents = () => {
  els.systemBannerRetry.addEventListener('click', checkBackendHealth);

  els.tabLogin.addEventListener('click', () => setAuthTab('login'));
  els.tabRegister.addEventListener('click', () => setAuthTab('register'));
  els.loginForm.addEventListener('submit', handleLoginSubmit);
  els.registerForm.addEventListener('submit', handleRegisterSubmit);

  els.mobileNavToggle.addEventListener('click', () => {
    els.mainNav.classList.toggle('open');
  });

  els.brandHomeLink.addEventListener('click', (e) => {
    e.preventDefault();
    switchView('dashboard');
  });

  els.navLinks.forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  els.logoutBtn.addEventListener('click', handleLogout);

  els.dashStartBtn.addEventListener('click', () => switchView('setup'));
  els.dashBrowseRolesBtn.addEventListener('click', () => switchView('setup'));
  els.dashViewHistoryBtn.addEventListener('click', () => switchView('history'));

  els.roleSearchInput.addEventListener('input', (e) => renderSetupRoles(e.target.value));
  els.startInterviewForm.addEventListener('submit', handleStartInterview);

  // Interview room controls
  els.exitInterviewBtn.addEventListener('click', () => {
    saveCurrentDraft();
    switchView('dashboard');
  });

  els.btnSpeakQuestion.addEventListener('click', speakCurrentQuestion);
  els.btnStopTts.addEventListener('click', () => {
    stopSpeaking();
    els.btnStopTts.classList.add('hidden');
    els.btnSpeakQuestion.textContent = '🔊 Speak Question';
  });

  els.btnToggleMic.addEventListener('click', () => {
    if (recognizer.isListening) {
      recognizer.stop();
    } else {
      stopSpeaking();
      els.sttFallbackNotice.classList.add('hidden');
      recognizer.start('en-US');
    }
  });

  els.answerTextarea.addEventListener('input', () => {
    saveCurrentDraft();
    updateLiveAnswerMetrics();
  });

  els.btnClearAnswer.addEventListener('click', () => {
    els.answerTextarea.value = '';
    saveCurrentDraft();
    updateLiveAnswerMetrics();
  });

  els.btnPrevQuestion.addEventListener('click', () => {
    saveCurrentDraft();
    loadQuestionAtIndex(state.session.currentIndex - 1);
  });

  els.btnNextQuestion.addEventListener('click', () => {
    saveCurrentDraft();
    loadQuestionAtIndex(state.session.currentIndex + 1);
  });

  els.btnSubmitAnswer.addEventListener('click', handleSubmitAndEvaluateAnswer);
  els.btnFinishInterview.addEventListener('click', handleFinishInterview);

  // Report controls
  els.reportHistoryBtn.addEventListener('click', () => switchView('history'));
  els.reportNewBtn.addEventListener('click', () => switchView('setup'));

  // History controls
  els.historyStatusFilter.addEventListener('change', (e) => {
    state.historyStatus = e.target.value;
    loadInterviewHistory(1);
  });
  els.historyRefreshBtn.addEventListener('click', () => loadInterviewHistory(state.historyPage));
  els.historyPrevBtn.addEventListener('click', () => loadInterviewHistory(state.historyPage - 1));
  els.historyNextBtn.addEventListener('click', () => loadInterviewHistory(state.historyPage + 1));

  // Profile
  els.profileForm.addEventListener('submit', handleProfileSave);

  setUnauthorizedHandler((msg) => {
    clearSession();
    state.user = null;
    showAuthScreen();
    showToast(msg || 'Session expired. Please sign in again.', 'warning', 4500);
  });
};

const bootstrap = async () => {
  bindEvents();
  renderVoiceCapabilities();
  await Promise.all([checkBackendHealth(), loadJobRoles()]);

  const token = getStoredToken();
  if (!token) {
    showAuthScreen();
    return;
  }

  try {
    const profileRes = await api.getProfile();
    state.user = profileRes.data.user;
    state.stats = profileRes.data.stats;
    showAppShell();
    await switchView('dashboard');
  } catch (err) {
    clearSession();
    showAuthScreen();
  }
};

bootstrap();
