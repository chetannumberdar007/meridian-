const BASE_URL = import.meta.env.VITE_API_URL || "/api";

async function request(path, { method = "GET", body, token, isForm = false } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(isForm ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return {};

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(data.error || "Request failed.");
    error.fields = data.fields;
    error.status = res.status;
    throw error;
  }

  return data;
}

// Generic CRUD helper for the simple list-based resources (projects,
// skills, education). Certificates and messages have their own shapes
// (file upload / public-facing endpoint) so they're defined separately.
function crud(resource) {
  return {
    list: (token) => request(`/${resource}`, { token }),
    create: (token, payload) => request(`/${resource}`, { method: "POST", token, body: payload }),
    update: (token, id, payload) => request(`/${resource}/${id}`, { method: "PUT", token, body: payload }),
    remove: (token, id) => request(`/${resource}/${id}`, { method: "DELETE", token }),
  };
}

export const api = {
  register: (payload) => request("/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/auth/login", { method: "POST", body: payload }),
  me: (token) => request("/auth/me", { token }),

  profile: {
    get: (token) => request("/profile", { token }),
    update: (token, payload) => request("/profile", { method: "PATCH", token, body: payload }),
  },

  projects: crud("projects"),
  skills: crud("skills"),
  education: crud("education"),

  certificates: {
    list: (token) => request("/certificates", { token }),
    create: (token, formData) => request("/certificates", { method: "POST", token, body: formData, isForm: true }),
    remove: (token, id) => request(`/certificates/${id}`, { method: "DELETE", token }),
  },

  messages: {
    list: (token) => request("/messages", { token }),
    markRead: (token, id) => request(`/messages/${id}/read`, { method: "PATCH", token }),
    remove: (token, id) => request(`/messages/${id}`, { method: "DELETE", token }),
  },
};