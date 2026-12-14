import api from './api.js';

export const settingsService = {
  async getSettings() {
    return api.get('/api/settings');
  },
  async updateSettings(settingsMap) {
    return api.patch('/api/settings', settingsMap);
  },
  async getDashboardSummary() {
    return api.get('/api/dashboard/summary');
  }
};
