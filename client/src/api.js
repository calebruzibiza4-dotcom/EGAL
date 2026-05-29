const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api';

function getAuthHeaders() {
  const token = localStorage.getItem('adminToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, options = {}) {
  const headers = {
    ...getAuthHeaders(),
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    if (options.body && typeof options.body !== 'string') {
      options.body = JSON.stringify(options.body);
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    headers,
    credentials: 'include',
    ...options,
  });

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(body?.error || 'API request failed');
  }
  return body;
}

export function fetchReports() {
  return request('/reports');
}

export function fetchResources() {
  return request('/resources');
}

export function submitReport(payload) {
  if (payload instanceof FormData) {
    return request('/reports', {
      method: 'POST',
      body: payload,
    });
  }

  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (value === null || value === undefined) return;
    if (key === 'evidence') {
      formData.append('evidence', value);
    } else {
      formData.append(key, value);
    }
  });
  return request('/reports', {
    method: 'POST',
    body: formData,
  });
}

export function adminLogin(credentials) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function fetchAdminReports() {
  return request('/admin/reports');
}

export function updateAdminReportStatus(reportId, status) {
  return request(`/admin/reports/${reportId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}
