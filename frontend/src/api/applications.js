import api from './client';

export const applicationsApi = {
  list: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    );
    const { data } = await api.get('/applications', { params: cleanParams });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/applications/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post('/applications', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/applications/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    await api.delete(`/applications/${id}`);
  },
  exportCsv: async () => {
    const response = await api.get('/applications/export/csv', {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'job_applications.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
