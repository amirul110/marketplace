import api from './api';

export const profileService = {
  update: (payload) => api.put('/auth/profile', payload).then((r) => r.data),
  changePassword: (current_password, new_password) =>
    api
      .post('/auth/change-password', { current_password, new_password })
      .then((r) => r.data),
};
