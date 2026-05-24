import api from './api';

export const paymentService = {
  // body: { order_id, payment_method, bank_code?, ewallet_provider? }
  charge: (body) => api.post('/payments/charge', body).then((r) => r.data),
  getByCode: (code) => api.get(`/payments/by-code/${code}`).then((r) => r.data),
  simulatePaid: (code) =>
    api.post(`/payments/by-code/${code}/simulate-paid`).then((r) => r.data),
  forOrder: (orderId) => api.get(`/payments/order/${orderId}`).then((r) => r.data),
};
