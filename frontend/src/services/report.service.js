import api from './api';

export const reportService = {
  sellerSummary: () => api.get('/reports/seller/summary').then((r) => r.data),
  sellerTimeline: () => api.get('/reports/seller/timeline').then((r) => r.data),
  adminLedger: () => api.get('/reports/admin/ledger').then((r) => r.data),
  adminTimeline: () => api.get('/reports/admin/timeline').then((r) => r.data),
  adminTransactions: (params = {}) =>
    api.get('/reports/admin/transactions', { params }).then((r) => r.data),
};
