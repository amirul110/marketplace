import api from './api';

export const orderService = {
  myOrders: () => api.get('/orders').then((r) => r.data),
  get: (id) => api.get(`/orders/${id}`).then((r) => r.data),
  checkout: (payload) => api.post('/orders/checkout', payload).then((r) => r.data),
  pay: (id) => api.post(`/orders/${id}/pay`).then((r) => r.data),
  ship: (id, payload) => api.post(`/orders/${id}/ship`, payload).then((r) => r.data),
  deliver: (id) => api.post(`/orders/${id}/deliver`).then((r) => r.data),
  complete: (id) => api.post(`/orders/${id}/complete`).then((r) => r.data),
};
