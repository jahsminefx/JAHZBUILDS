import api from './api.js';

export const servicesService = {
  async getPublicServices() {
    return api.get('/api/services');
  },
  async getAdminServices() {
    return api.get('/api/services/admin/all');
  },
  async createService(data) {
    return api.post('/api/services', data);
  },
  async updateService(id, data) {
    return api.patch(`/api/services/${id}`, data);
  },
  async deleteService(id) {
    return api.delete(`/api/services/${id}`);
  }
};
