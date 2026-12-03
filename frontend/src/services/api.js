import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const AUTH_STORAGE_KEY = 'transactflow_auth';

let inMemoryToken = null;

export function encodeBasicAuth(username, password) {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

export function getStoredAuth() {
  try {
    const raw = sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.token && parsed?.user) {
      inMemoryToken = parsed.token;
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveAuthSession(token, user) {
  inMemoryToken = token;
  sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ token, user }));
}

export function clearAuthSession() {
  inMemoryToken = null;
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  if (!config.headers.Authorization && inMemoryToken) {
    config.headers.Authorization = `Basic ${inMemoryToken}`;
  }
  return config;
});

/**
 * Extracts a user-friendly error message from an Axios error response.
 */
export function getErrorMessage(error, fallback = 'An unexpected error occurred. Please try again.') {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'The request timed out. Please check if the backend server is running.';
  }
  if (!error.response) {
    return 'Unable to connect to the TransactFlow server. Please ensure the backend is running on port 8080.';
  }
  return fallback;
}

export async function loginWithBasicAuth(username, password, role) {
  const token = encodeBasicAuth(username.trim(), password);
  const response = await apiClient.post(
    '/auth/login',
    null,
    {
      params: role ? { role } : undefined,
      headers: {
        Authorization: `Basic ${token}`,
      },
    }
  );
  saveAuthSession(token, response.data);
  return response.data;
}

export async function signupClient({ fullName, username, password, initialDeposit }) {
  const normalizedUsername = username.trim().toLowerCase();
  const response = await apiClient.post('/auth/signup', {
    fullName: fullName.trim(),
    username: normalizedUsername,
    password,
    initialDeposit: initialDeposit !== '' && initialDeposit !== null && initialDeposit !== undefined
      ? Number(Number(initialDeposit).toFixed(2))
      : 0,
  });
  const token = encodeBasicAuth(normalizedUsername, password);
  saveAuthSession(token, response.data);
  return response.data;
}

export async function getAccounts() {
  const response = await apiClient.get('/accounts');
  return response.data;
}

export async function getAccountDetails(accountId) {
  const response = await apiClient.get(`/accounts/${accountId}`);
  return response.data;
}

export async function getAccountBalance(accountId) {
  const response = await apiClient.get(`/accounts/${accountId}/balance`);
  return response.data;
}

export async function depositFunds(accountId, payload, credentials = null) {
  const headers = credentials
    ? { Authorization: `Basic ${encodeBasicAuth(credentials.username, credentials.password)}` }
    : undefined;
  const response = await apiClient.post(`/accounts/${accountId}/deposit`, payload, { headers });
  return response.data;
}

export async function withdrawFunds(accountId, payload, credentials = null) {
  const headers = credentials
    ? { Authorization: `Basic ${encodeBasicAuth(credentials.username, credentials.password)}` }
    : undefined;
  const response = await apiClient.post(`/accounts/${accountId}/withdraw`, payload, { headers });
  return response.data;
}

export async function getTransactions(accountId, type = '') {
  const params = type ? { type } : undefined;
  const response = await apiClient.get(`/accounts/${accountId}/transactions`, { params });
  return response.data;
}

export default apiClient;
