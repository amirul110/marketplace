import api from './api';

export const refundService = {
  // payload: { order_id, reason, description, files: File[] }
  create: ({ order_id, reason, description, files = [] }) => {
    const fd = new FormData();
    fd.append('order_id', order_id);
    fd.append('reason', reason);
    fd.append('description', description);
    files.forEach((f) => fd.append('evidences', f));
    return api
      .post('/refunds', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data);
  },
  get: (id) => api.get(`/refunds/${id}`).then((r) => r.data),
  listForSeller: () => api.get('/refunds/seller').then((r) => r.data),
  approve: (id) => api.post(`/refunds/${id}/approve`).then((r) => r.data),
  reject: (id, sellerResponse) =>
    api.post(`/refunds/${id}/reject`, { seller_response: sellerResponse }).then((r) => r.data),
};
