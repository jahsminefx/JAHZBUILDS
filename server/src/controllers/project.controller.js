import { prisma } from '../config/prisma.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { slugify } from '../utils/slugify.js';
import { MediaService } from '../services/media.service.js';

export class ProjectController {
  /**
   * Public: List published projects
   */
  static async getPublicProjects(req, res, next) {
    try {
      const { featured, technology } = req.query;

      const where = { published: true };
      if (featured === 'true') {
        where.featured = true;
      }
      if (technology) {
        where.technologies = { has: technology };
      }

      const projects = await prisma.project.findMany({
        where,
        orderBy: [
          { order: 'asc' },
          { createdAt: 'desc' }
        ],
        include: {
          images: {
            orderBy: { order: 'asc' }
          }
        }
      });

      return successResponse(res, projects);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Public: List featured projects
   */
  static async getFeaturedProjects(req, res, next) {
    try {
      const projects = await prisma.project.findMany({
        where: { published: true, featured: true },
        orderBy: [
          { order: 'asc' },
          { createdAt: 'desc' }
        ],
        include: {
          images: {
            orderBy: { order: 'asc' }
          }
        }
      });

      return successResponse(res, projects);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Public: Get published project by slug
   */
  static async getProjectBySlug(req, res, next) {
    try {
      const { slug } = req.params;

      const project = await prisma.project.findUnique({
        where: { slug },
        include: {
          images: {
            orderBy: { order: 'asc' }
          }
        }
      });

      if (!project || !project.published) {
        return errorResponse(res, 'Project case study not found', 404, 'NOT_FOUND');
      }

      return successResponse(res, project);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: List all projects (including drafts)
   */
  static async getAdminProjects(req, res, next) {
    try {
      const projects = await prisma.project.findMany({
        orderBy: [
          { order: 'asc' },
          { createdAt: 'desc' }
        ],
        include: {
          images: {
            orderBy: { order: 'asc' }
          }
        }
      });

      return successResponse(res, projects);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: Get single project by ID for editing
   */
  static async getAdminProjectById(req, res, next) {
    try {
      const { id } = req.params;

      const project = await prisma.project.findUnique({
        where: { id },
        include: {
          images: {
            orderBy: { order: 'asc' }
          }
        }
      });

      if (!project) {
        return errorResponse(res, 'Project not found', 404, 'NOT_FOUND');
      }

      return successResponse(res, project);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: Create project
   */
  static async createProject(req, res, next) {
    try {
      const data = { ...req.body };
      if (!data.slug && data.title) {
        data.slug = slugify(data.title);
      }

      const { images, ...projectData } = data;

      const project = await prisma.project.create({
        data: {
          ...projectData,
          publishedAt: projectData.published ? new Date() : null,
          images: images && images.length > 0 ? {
            create: images.map((img, idx) => ({
              url: img.url,
              publicId: img.publicId || `img_${Date.now()}_${idx}`,
              caption: img.caption || null,
              order: img.order !== undefined ? img.order : idx
            }))
          } : undefined
        },
        include: { images: true }
      });

      return successResponse(res, project, 'Project created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: Update project
   */
  static async updateProject(req, res, next) {
    try {
      const { id } = req.params;
      const data = { ...req.body };

      // Check if project exists
      const existing = await prisma.project.findUnique({
        where: { id },
        include: { images: true }
      });

      if (!existing) {
        return errorResponse(res, 'Project not found', 404, 'NOT_FOUND');
      }

      const { images, ...projectData } = data;

      // Handle published timestamp
      if (projectData.published && !existing.published) {
        projectData.publishedAt = new Date();
      }

      // Update project and sync images if supplied
      const updated = await prisma.$transaction(async (tx) => {
        if (images !== undefined) {
          // Replace or sync gallery images
          await tx.projectImage.deleteMany({ where: { projectId: id } });
          if (images.length > 0) {
            await tx.projectImage.createMany({
              data: images.map((img, idx) => ({
                projectId: id,
                url: img.url,
                publicId: img.publicId || `img_${Date.now()}_${idx}`,
                caption: img.caption || null,
                order: img.order !== undefined ? img.order : idx
              }))
            });
          }
        }

        return tx.project.update({
          where: { id },
          data: projectData,
          include: { images: { orderBy: { order: 'asc' } } }
        });
      });

      return successResponse(res, updated, 'Project updated successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: Delete project and its associated media assets
   */
  static async deleteProject(req, res, next) {
    try {
      const { id } = req.params;

      const project = await prisma.project.findUnique({
        where: { id },
        include: { images: true }
      });

      if (!project) {
        return errorResponse(res, 'Project not found', 404, 'NOT_FOUND');
      }

      // 1. Delete cover image
      if (project.coverImageId) {
        await MediaService.deleteAsset(project.coverImageId);
      }

      // 2. Delete gallery images
      if (project.images && project.images.length > 0) {
        for (const img of project.images) {
          if (img.publicId) {
            await MediaService.deleteAsset(img.publicId);
          }
        }
      }

      // 3. Delete from database (cascade deletes images)
      await prisma.project.delete({ where: { id } });

      return successResponse(res, null, 'Project and media deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}
