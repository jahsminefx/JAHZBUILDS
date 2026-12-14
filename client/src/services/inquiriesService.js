import api from './api.js';

export const inquiriesService = {
  async submitInquiry(inquiryData) {
    return api.post('/api/inquiries', inquiryData);
  },
  async getInquiries(params = {}) {
    return api.get('/api/inquiries', { params });
  },
  async getInquiryById(id) {
    return api.get(`/api/inquiries/${id}`);
  },
  async updateInquiry(id, data) {
    return api.patch(`/api/inquiries/${id}`, data);
  },
  async deleteInquiry(id) {
    return api.delete(`/api/inquiries/${id}`);
  }
};
