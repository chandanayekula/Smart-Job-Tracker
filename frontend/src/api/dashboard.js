import api from './client';

export const dashboardApi = {
  summary: async () => {
    const { data } = await api.get('/dashboard/summary');
    return data;
  },
  statusDistribution: async () => {
    const { data } = await api.get('/dashboard/status-distribution');
    return data;
  },
  companyDistribution: async (limit = 8) => {
    const { data } = await api.get('/dashboard/company-distribution', { params: { limit } });
    return data;
  },
  monthlyTrends: async (months = 6) => {
    const { data } = await api.get('/dashboard/monthly-trends', { params: { months } });
    return data;
  },
  upcomingInterviews: async (limit = 5) => {
    const { data } = await api.get('/dashboard/upcoming-interviews', { params: { limit } });
    return data;
  },
  followUps: async (limit = 10) => {
    const { data } = await api.get('/dashboard/follow-ups', { params: { limit } });
    return data;
  },
};
