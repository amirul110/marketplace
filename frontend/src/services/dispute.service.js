import api from './api';

export const disputeService = {
  list: () => api.get('/disputes').then((r) => r.data),
  get: (id) => api.get(`/disputes/${id}`).then((r) => r.data),
  resolve: (id, payload) => api.post(`/disputes/${id}/resolve`, payload).then((r) => r.data),
};
