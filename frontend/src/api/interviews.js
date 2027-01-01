import api from './client';

export const interviewsApi = {
  list: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    );
    const { data } = await api.get('/interviews', { params: cleanParams });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/interviews/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post('/interviews', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/interviews/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    await api.delete(`/interviews/${id}`);
  },
};
