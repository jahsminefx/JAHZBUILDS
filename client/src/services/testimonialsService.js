import api from './api.js';

export const testimonialsService = {
  async getPublicTestimonials() {
    return api.get('/api/testimonials');
  },
  async getAdminTestimonials() {
    return api.get('/api/testimonials/admin/all');
  },
  async createTestimonial(data) {
    return api.post('/api/testimonials', data);
  },
  async updateTestimonial(id, data) {
    return api.patch(`/api/testimonials/${id}`, data);
  },
  async deleteTestimonial(id) {
    return api.delete(`/api/testimonials/${id}`);
  }
};
