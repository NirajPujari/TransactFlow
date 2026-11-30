import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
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

export async function depositFunds(accountId, payload) {
  const response = await apiClient.post(`/accounts/${accountId}/deposit`, payload);
  return response.data;
}

export async function withdrawFunds(accountId, payload) {
  const response = await apiClient.post(`/accounts/${accountId}/withdraw`, payload);
  return response.data;
}

export async function getTransactions(accountId, type = '') {
  const params = type ? { type } : undefined;
  const response = await apiClient.get(`/accounts/${accountId}/transactions`, { params });
  return response.data;
}

export default apiClient;
