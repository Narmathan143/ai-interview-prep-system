export const showToast = (message, type = 'info', durationMs = 3600) => {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  window.setTimeout(() => {
    toast.remove();
  }, durationMs);
};

export const setButtonLoading = (button, isLoading, loadingText = 'Please wait...') => {
  if (!button) return;
  if (isLoading) {
    button.dataset.originalText = button.textContent;
    button.textContent = loadingText;
    button.disabled = true;
  } else {
    if (button.dataset.originalText) {
      button.textContent = button.dataset.originalText;
    }
    button.disabled = false;
  }
};

export const clearElement = (el) => {
  if (!el) return;
  while (el.firstChild) {
    el.removeChild(el.firstChild);
  }
};

export const populateBulletList = (ulElement, items, emptyMessage = 'None noted.') => {
  clearElement(ulElement);
  const safeItems = Array.isArray(items) && items.length > 0 ? items : [emptyMessage];
  safeItems.forEach((text) => {
    const li = document.createElement('li');
    li.textContent = text;
    ulElement.appendChild(li);
  });
};

export const formatReadinessLabel = (level) => {
  const map = {
    strong_candidate: 'Strong Candidate',
    interview_ready: 'Interview Ready',
    developing: 'Developing',
    needs_improvement: 'Needs Improvement',
  };
  return map[level] || 'Evaluated';
};

export const formatDate = (isoString) => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatTimer = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const getScoreBadgeClass = (score) => {
  if (score >= 80) return 'badge-success';
  if (score >= 60) return 'badge-primary';
  if (score >= 45) return 'badge-warning';
  return 'badge-danger';
};

export const createEl = (tag, { className = '', text = '', attrs = {} } = {}) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  Object.entries(attrs).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      el.setAttribute(key, String(value));
    }
  });
  return el;
};
