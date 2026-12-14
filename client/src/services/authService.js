import api from './api.js';

export const authService = {
  async login(credentials) {
    return api.post('/api/auth/login', credentials);
  },
  async logout() {
    return api.post('/api/auth/logout');
  },
  async getMe() {
    return api.get('/api/auth/me');
  }
};
