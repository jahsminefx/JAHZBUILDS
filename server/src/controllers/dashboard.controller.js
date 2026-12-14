import { prisma } from '../config/prisma.js';
import { successResponse } from '../utils/response.js';

export class DashboardController {
  static async getSummary(req, res, next) {
    try {
      // 1. Inquiries total & status breakdown
      const inquiries = await prisma.inquiry.findMany({
        select: {
          id: true,
          status: true,
          serviceInterest: true,
          budgetRange: true,
          createdAt: true
        }
      });

      const totalInquiries = inquiries.length;
      const newInquiries = inquiries.filter(i => i.status === 'NEW').length;
      const qualifiedInquiries = inquiries.filter(i => i.status === 'QUALIFIED').length;
      const wonInquiries = inquiries.filter(i => i.status === 'WON').length;

      // Status breakdown dictionary
      const statusCounts = inquiries.reduce((acc, curr) => {
        acc[curr.status] = (acc[curr.status] || 0) + 1;
        return acc;
      }, {
        NEW: 0,
        CONTACTED: 0,
        QUALIFIED: 0,
        WON: 0,
        CLOSED: 0,
        ARCHIVED: 0
      });

      // Service interest distribution
      const serviceInterestMap = inquiries.reduce((acc, curr) => {
        const key = curr.serviceInterest || 'Other';
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {});

      const serviceDistribution = Object.entries(serviceInterestMap).map(([name, count]) => ({
        name,
        count
      }));

      // Monthly trend (last 6 months)
      const months = [];
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthKey = d.toLocaleString('default', { month: 'short' });
        const year = d.getFullYear();
        const monthIndex = d.getMonth();

        const count = inquiries.filter(inq => {
          const inqDate = new Date(inq.createdAt);
          return inqDate.getFullYear() === year && inqDate.getMonth() === monthIndex;
        }).length;

        months.push({ month: monthKey, inquiries: count });
      }

      // 2. Project counts
      const totalProjects = await prisma.project.count();
      const publishedProjects = await prisma.project.count({ where: { published: true } });

      // 3. Service counts
      const totalServices = await prisma.service.count();

      // 4. Testimonial counts
      const totalTestimonials = await prisma.testimonial.count();

      // 5. Recent 5 inquiries
      const recentInquiries = await prisma.inquiry.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' }
      });

      return successResponse(res, {
        stats: {
          totalInquiries,
          newInquiries,
          qualifiedInquiries,
          wonInquiries,
          totalProjects,
          publishedProjects,
          totalServices,
          totalTestimonials
        },
        statusDistribution: Object.entries(statusCounts).map(([status, count]) => ({
          status,
          count
        })),
        serviceDistribution,
        monthlyTrend: months,
        recentInquiries
      });
    } catch (error) {
      next(error);
    }
  }
}
