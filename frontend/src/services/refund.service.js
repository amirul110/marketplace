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
  approve: (id, payload = {}) => api.post(`/refunds/${id}/approve`, payload).then((r) => r.data),
  reject: (id, sellerResponse) =>
    api
      .post(`/refunds/${id}/reject`, { seller_response: sellerResponse })
      .then((r) => r.data),
  shipBack: (id, body) => api.post(`/refunds/${id}/ship-back`, body || {}).then((r) => r.data),
  confirmReceived: (id) => api.post(`/refunds/${id}/confirm-received`).then((r) => r.data),
  verify: (id, decision, notes) =>
    api.post(`/refunds/${id}/verify`, { decision, notes }).then((r) => r.data),
  disputeVerification: (id, reason) =>
    api.post(`/refunds/${id}/dispute-verification`, { reason }).then((r) => r.data),
};
