import { prisma } from '../config/prisma.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { MediaService } from '../services/media.service.js';

export class TestimonialController {
  static async getPublicTestimonials(req, res, next) {
    try {
      const testimonials = await prisma.testimonial.findMany({
        where: { featured: true },
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }]
      });
      return successResponse(res, testimonials);
    } catch (error) {
      next(error);
    }
  }

  static async getAdminTestimonials(req, res, next) {
    try {
      const testimonials = await prisma.testimonial.findMany({
        orderBy: [{ order: 'asc' }, { createdAt: 'desc' }]
      });
      return successResponse(res, testimonials);
    } catch (error) {
      next(error);
    }
  }

  static async createTestimonial(req, res, next) {
    try {
      const testimonial = await prisma.testimonial.create({
        data: req.body
      });
      return successResponse(res, testimonial, 'Testimonial added successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  static async updateTestimonial(req, res, next) {
    try {
      const { id } = req.params;
      const testimonial = await prisma.testimonial.update({
        where: { id },
        data: req.body
      });
      return successResponse(res, testimonial, 'Testimonial updated successfully');
    } catch (error) {
      next(error);
    }
  }

  static async deleteTestimonial(req, res, next) {
    try {
      const { id } = req.params;
      const existing = await prisma.testimonial.findUnique({ where: { id } });
      if (!existing) {
        return errorResponse(res, 'Testimonial not found', 404, 'NOT_FOUND');
      }

      if (existing.avatarId) {
        await MediaService.deleteAsset(existing.avatarId);
      }

      await prisma.testimonial.delete({ where: { id } });
      return successResponse(res, null, 'Testimonial deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}
