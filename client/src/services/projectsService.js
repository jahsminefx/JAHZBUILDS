import api from './api.js';

export const projectsService = {
  async getPublicProjects(params = {}) {
    return api.get('/api/projects', { params });
  },
  async getFeaturedProjects() {
    return api.get('/api/projects/featured');
  },
  async getProjectBySlug(slug) {
    return api.get(`/api/projects/${slug}`);
  },
  // Admin Methods
  async getAdminProjects() {
    return api.get('/api/projects/admin/all');
  },
  async getAdminProjectById(id) {
    return api.get(`/api/projects/admin/${id}`);
  },
  async createProject(projectData) {
    return api.post('/api/projects', projectData);
  },
  async updateProject(id, projectData) {
    return api.patch(`/api/projects/${id}`, projectData);
  },
  async deleteProject(id) {
    return api.delete(`/api/projects/${id}`);
  }
};
