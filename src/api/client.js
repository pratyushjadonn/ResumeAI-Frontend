import axios from "axios";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8080";
const AUTH_SERVICE_BASE_URL = process.env.REACT_APP_AUTH_SERVICE_URL || "http://localhost:8081";
const ACCESS_TOKEN_KEY = "resumeai_access_token";
const REFRESH_TOKEN_KEY = "resumeai_refresh_token";
const USER_KEY = "resumeai_user";

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY) || "";
}

export function hasActiveSession() {
  return Boolean(getAccessToken() || localStorage.getItem(REFRESH_TOKEN_KEY));
}

function getAuthHeader() {
  const token = getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function getUserHeaders() {
  const stored = getStoredUser();
  if (!stored?.id) {
    return {};
  }
  return {
    "X-User-Id": String(stored.id),
    "X-User-Plan": stored.premium ? "PREMIUM" : "FREE",
  };
}

function mapAuthUser(userProfile) {
  if (!userProfile) {
    return null;
  }

  if (Object.prototype.hasOwnProperty.call(userProfile, "premium")) {
    return userProfile;
  }

  return {
    id: userProfile.id,
    name: userProfile.fullName,
    email: userProfile.email,
    premium: userProfile.subscriptionPlan === "PREMIUM",
    role: userProfile.role,
    phone: userProfile.phone || "",
  };
}

export function saveAuthSession(authResponse) {
  localStorage.setItem(ACCESS_TOKEN_KEY, authResponse.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, authResponse.refreshToken);
  localStorage.setItem(USER_KEY, JSON.stringify(mapAuthUser(authResponse.user)));
}

export function clearAuthSession() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_error) {
    return null;
  }
}

export function getGoogleLoginUrl() {
  return `${AUTH_SERVICE_BASE_URL}/api/v1/auth/oauth2/authorization/google`;
}

export function handleOAuthCallbackFragment(fragmentOrSearch) {
  const rawValue = fragmentOrSearch || "";
  const normalized = rawValue.replace(/^#/, "").replace(/^\?/, "");
  if (!normalized) {
    return false;
  }

  const params = new URLSearchParams(normalized);
  const accessToken = params.get("accessToken") || "";
  const refreshToken = params.get("refreshToken") || "";

  if (!accessToken || !refreshToken) {
    return false;
  }

  saveAuthSession({
    accessToken,
    refreshToken,
    tokenType: params.get("tokenType") || "Bearer",
    expiresIn: Number(params.get("expiresIn") || 0),
    user: getStoredUser(),
  });
  return true;
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

const authClient = axios.create({
  baseURL: AUTH_SERVICE_BASE_URL,
  timeout: 20000,
});

function resolveErrorMessage(payload, status) {
  if (payload && typeof payload === "object") {
    if (typeof payload.message === "string" && payload.message.trim()) {
      return payload.message;
    }
    if (typeof payload.error === "string" && payload.error.trim()) {
      return payload.error;
    }

    const firstFieldError = Object.values(payload).find(
      (value) => typeof value === "string" && value.trim()
    );
    if (firstFieldError) {
      return firstFieldError;
    }
  }

  if (typeof payload === "string" && payload.trim()) {
    return payload;
  }

  return `Request failed: ${status}`;
}

async function request(path, options = {}) {
  const responseConfig = {
    url: path,
    method: options.method || "GET",
    headers: {
      ...getAuthHeader(),
      ...getUserHeaders(),
      ...(options.headers || {}),
    },
  };

  if (options.body !== undefined) {
    responseConfig.data = options.body;
  }

  try {
    const response = await apiClient.request(responseConfig);
    return response.data;
  } catch (error) {
    if (error.response) {
      const payload = error.response.data;
      const message = resolveErrorMessage(payload, error.response.status);
      throw new Error(message);
    }
    throw new Error(error.message || "Network request failed");
  }
}

async function authRequest(path, options = {}) {
  const responseConfig = {
    url: path,
    method: options.method || "GET",
    headers: {
      ...(options.headers || {}),
    },
  };

  if (options.body !== undefined) {
    responseConfig.data = options.body;
  }

  try {
    const response = await authClient.request(responseConfig);
    return response.data;
  } catch (error) {
    if (error.response) {
      const payload = error.response.data;
      const message = resolveErrorMessage(payload, error.response.status);
      throw new Error(message);
    }
    throw new Error(error.message || "Network request failed");
  }
}

function withUserHeaders(userId, headers = {}) {
  return {
    ...getAuthHeader(),
    ...headers,
    "X-User-Id": String(userId),
  };
}

export async function login(payload) {
  const response = await authRequest("/api/v1/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  saveAuthSession(response);
  return mapAuthUser(response.user);
}

export async function register(payload) {
  return authRequest("/api/v1/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function verifyOtp(payload) {
  return authRequest("/api/v1/auth/verify-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function resendOtp(payload) {
  return authRequest("/api/v1/auth/resend-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function forgotPassword(payload) {
  return authRequest("/api/v1/auth/forgot-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function resetPassword(payload) {
  return authRequest("/api/v1/auth/reset-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function me() {
  const userProfile = await authRequest("/api/v1/auth/me", {
    headers: getAuthHeader(),
  });
  const mappedUser = mapAuthUser(userProfile);
  localStorage.setItem(USER_KEY, JSON.stringify(mappedUser));
  return mappedUser;
}

export async function logout() {
  try {
    await authRequest("/api/v1/auth/logout", {
      method: "POST",
      headers: getAuthHeader(),
    });
  } catch (_error) {
    // Ignore logout API failures and clear local session anyway.
  }
  clearAuthSession();
}

export function getResumes(userId, params = "") {
  return request(`/api/v1/resumes${params ? `?${params}` : ""}`, {
    headers: withUserHeaders(userId),
  });
}

export function createResume(userId, body) {
  return request("/api/v1/resumes", {
    method: "POST",
    headers: withUserHeaders(userId, { "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  });
}

export function updateResume(userId, resumeId, body) {
  return request(`/api/v1/resumes/${resumeId}`, {
    method: "PUT",
    headers: withUserHeaders(userId, { "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  });
}

export function deleteResume(userId, resumeId) {
  return request(`/api/v1/resumes/${resumeId}`, {
    method: "DELETE",
    headers: withUserHeaders(userId),
  });
}

export function duplicateResume(userId, resumeId) {
  return request(`/api/v1/resumes/${resumeId}/duplicate`, {
    method: "POST",
    headers: withUserHeaders(userId),
  });
}

export function getSections(userId, resumeId) {
  return request(`/api/v1/resumes/${resumeId}/sections`, {
    headers: withUserHeaders(userId),
  });
}

export function updateSection(userId, resumeId, sectionId, body) {
  return request(`/api/v1/resumes/${resumeId}/sections/${sectionId}`, {
    method: "PUT",
    headers: withUserHeaders(userId, { "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  });
}

export function createSection(userId, resumeId, body) {
  return request(`/api/v1/resumes/${resumeId}/sections`, {
    method: "POST",
    headers: withUserHeaders(userId, { "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  });
}

export function deleteSection(userId, resumeId, sectionId) {
  return request(`/api/v1/resumes/${resumeId}/sections/${sectionId}`, {
    method: "DELETE",
    headers: withUserHeaders(userId),
  });
}

export function toggleSectionVisibility(userId, resumeId, sectionId) {
  return request(`/api/v1/resumes/${resumeId}/sections/${sectionId}/visibility`, {
    method: "PATCH",
    headers: withUserHeaders(userId),
  });
}

export function getTemplates(category = "") {
  return request(`/api/v1/templates${category ? `?category=${encodeURIComponent(category)}` : ""}`);
}

export function getAiHistory(userId) {
  return request("/api/v1/ai/history", {
    headers: { "X-User-Id": String(userId) },
  });
}

export function getAiQuota(userId, premium) {
  return request("/api/v1/ai/quota", {
    headers: {
      "X-User-Id": String(userId),
      "X-User-Plan": premium ? "PREMIUM" : "FREE",
    },
  });
}

export function generateSummary(body) {
  return request("/api/v1/ai/summary", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function runAtsCheck(body) {
  return request("/api/v1/ai/ats", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function generateSectionSummary(body) {
  return request("/api/v1/ai/section-summary", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function improveSectionWithAi(body) {
  return request("/api/v1/ai/improve-section", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function updateResumeAtsScore(userId, resumeId, score) {
  return request(`/api/v1/resumes/${resumeId}/ats-score?score=${encodeURIComponent(score)}`, {
    method: "PATCH",
    headers: withUserHeaders(userId),
  });
}

export function getJobMatchesByUser(userId) {
  return request(`/api/v1/job-matches?userId=${userId}`);
}

export function analyzeJobMatch(body) {
  return request("/api/v1/job-matches/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function fetchLinkedInJobs(body) {
  return request("/api/v1/job-matches/fetch/linkedin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function fetchNaukriJobs(body) {
  return request("/api/v1/job-matches/fetch/naukri", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function bookmarkJob(matchId) {
  return request(`/api/v1/job-matches/${matchId}/bookmark`, {
    method: "POST",
  });
}

export function createExport(format, body) {
  return request(`/api/v1/exports/${format.toLowerCase()}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function getExportsByUser(userId) {
  return request(`/api/v1/exports?userId=${userId}`);
}

export function getNotifications(userId) {
  return request(`/api/v1/notifications?userId=${userId}`);
}

export function getUnreadCount(userId) {
  return request(`/api/v1/notifications/unread-count?userId=${userId}`);
}

export function markNotificationRead(id) {
  return request(`/api/v1/notifications/${id}/read`, {
    method: "POST",
  });
}

export function createNotification(body) {
  return request("/api/v1/notifications", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function broadcastNotification(body) {
  return request("/api/v1/notifications/broadcast", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
