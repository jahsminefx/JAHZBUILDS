import { prisma } from '../config/prisma.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { slugify } from '../utils/slugify.js';

export class ServiceController {
  static async getPublicServices(req, res, next) {
    try {
      const services = await prisma.service.findMany({
        where: { published: true },
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }]
      });
      return successResponse(res, services);
    } catch (error) {
      next(error);
    }
  }

  static async getAdminServices(req, res, next) {
    try {
      const services = await prisma.service.findMany({
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }]
      });
      return successResponse(res, services);
    } catch (error) {
      next(error);
    }
  }

  static async createService(req, res, next) {
    try {
      const data = { ...req.body };
      if (!data.slug && data.title) {
        data.slug = slugify(data.title);
      }

      const service = await prisma.service.create({ data });
      return successResponse(res, service, 'Service created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  static async updateService(req, res, next) {
    try {
      const { id } = req.params;
      const data = { ...req.body };

      const service = await prisma.service.update({
        where: { id },
        data
      });
      return successResponse(res, service, 'Service updated successfully');
    } catch (error) {
      next(error);
    }
  }

  static async deleteService(req, res, next) {
    try {
      const { id } = req.params;
      await prisma.service.delete({ where: { id } });
      return successResponse(res, null, 'Service deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}
