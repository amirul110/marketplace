import api from './api';

export const conversationService = {
  // body: { seller_id, product_id?, order_id? } -- buyer only
  getOrCreate: (body) => api.post('/conversations', body).then((r) => r.data),
  list: () => api.get('/conversations').then((r) => r.data),
  detail: (id) => api.get(`/conversations/${id}`).then((r) => r.data),
  messages: (id) => api.get(`/conversations/${id}/messages`).then((r) => r.data),
  markRead: (id) => api.post(`/conversations/${id}/read`).then((r) => r.data),
  send: (id, { body, attachment }) => {
    const fd = new FormData();
    if (body) fd.append('body', body);
    if (attachment) fd.append('attachment', attachment);
    return api
      .post(`/conversations/${id}/messages`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
};
