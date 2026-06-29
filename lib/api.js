const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Request failed.");
  }

  return data;
}

export async function loginWithGoogle(idToken) {
  return request("/api/auth/google", {
    method: "POST",
    body: JSON.stringify({ idToken }),
  });
}

export async function getSession() {
  return request("/api/auth/session", { method: "GET" });
}

export async function logoutSession() {
  return request("/api/auth/logout", { method: "POST" });
}

export async function generateResume(payload) {
  return request("/api/generate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function saveResume(payload) {
  return request("/api/save", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getResumes() {
  return request("/api/resumes", { method: "GET" });
}

export async function deleteResume(id) {
  return request(`/api/resume/${id}`, { method: "DELETE" });
}
