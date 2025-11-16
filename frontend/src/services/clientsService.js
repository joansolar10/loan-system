import api from './api';

export async function searchDNI(dni) {
  const response = await api.post('/clients/search-dni', { dni });
  return response.data;
}

export async function createClient(clientData) {
  const response = await api.post('/clients', clientData);
  return response.data;
}

export async function listClients(params = {}) {
  const response = await api.get('/clients', { params });
  return response.data;
}

export async function getClient(id) {
  const response = await api.get(`/clients/${id}`);
  return response.data;
}

export async function updateClient(id, clientData) {
  const response = await api.put(`/clients/${id}`, clientData);
  return response.data;
}
