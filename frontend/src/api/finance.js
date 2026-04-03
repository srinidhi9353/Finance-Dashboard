import api from "./client.js";

/** Must match backend `API_VERSION` (default v1) */
const V = import.meta.env.VITE_API_VERSION || "v1";

export async function login(payload) {
  const { data } = await api.post("/auth/login", payload);
  return data;
}

export async function register(payload) {
  const { data } = await api.post("/auth/register", payload);
  return data;
}

export async function fetchMe() {
  const { data } = await api.get(`/${V}/users/me`);
  return data;
}

export async function fetchUsers() {
  const { data } = await api.get(`/${V}/users`);
  return data;
}

export async function createUser(payload) {
  const { data } = await api.post(`/${V}/users`, payload);
  return data;
}

export async function toggleUserStatus(userId) {
  const { data } = await api.patch(`/${V}/users/toggle-status/${userId}`);
  return data;
}

export async function fetchDashboard() {
  const { data } = await api.get(`/${V}/dashboard`);
  return data;
}

export async function fetchRecords(params) {
  const { data } = await api.get(`/${V}/records`, { params });
  return data;
}

export async function createRecord(payload) {
  const { data } = await api.post(`/${V}/records`, payload);
  return data;
}

export async function updateRecord(recordId, payload) {
  const { data } = await api.patch(`/${V}/records/${recordId}`, payload);
  return data;
}

export async function deleteRecord(recordId) {
  const { data } = await api.delete(`/${V}/records/${recordId}`);
  return data;
}
