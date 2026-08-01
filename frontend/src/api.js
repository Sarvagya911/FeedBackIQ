const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    // some endpoints (e.g. webhook) may not return JSON
  }

  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  register: (payload) => request("/api/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/api/auth/login", { method: "POST", body: payload }),
  getFeedback: (token, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/api/feedback${qs ? `?${qs}` : ""}`, { token });
  },
  updateStatus: (token, id, status) =>
    request(`/api/feedback/${id}`, { method: "PATCH", token, body: { status } }),
  requestFeedback: (token, customerPhone) =>
    request(`/api/feedback/request`, { method: "POST", token, body: { customerPhone } }),
};
