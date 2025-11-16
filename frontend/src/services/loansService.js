import api from './api';

export async function createLoan(loanData) {
  const response = await api.post('/loans', loanData);
  return response.data;
}

export async function listLoans(params = {}) {
  const response = await api.get('/loans', { params });
  return response.data;
}

export async function getLoan(id) {
  const response = await api.get(`/loans/${id}`);
  return response.data;
}

export async function getSchedule(id) {
  const response = await api.get(`/loans/${id}/schedule`);
  return response.data;
}

export async function downloadSchedulePDF(id) {
  const response = await api.get(`/loans/${id}/schedule/pdf`, {
    responseType: 'blob',
  });
  return response.data;
}

export async function emailSchedule(id, email) {
  const response = await api.post(`/loans/${id}/schedule/email`, { email });
  return response.data;
}

export async function payInstallment(loanId, numero, data) {
  const response = await api.post(`/loans/${loanId}/installments/${numero}/pay`, data);
  return response.data;
}

export async function getDeclarations(id) {
  const response = await api.get(`/loans/${id}/declarations`);
  return response.data;
}

export async function downloadDeclarationPDF(loanId, declarationId) {
  const response = await api.get(`/loans/${loanId}/declarations/${declarationId}/pdf`, {
    responseType: 'blob',
  });
  return response.data;
}

export async function getDashboardStats() {
  const response = await api.get('/loans/dashboard/stats');
  return response.data;
}
