import { prisma } from '../config/prisma.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { enqueueInquiryEmails } from '../jobs/email.queue.js';

export class InquiryController {
  /**
   * Public: Submit new contact form inquiry with anti-spam defense
   */
  static async submitInquiry(req, res, next) {
    try {
      const {
        name,
        email,
        phone,
        businessName,
        serviceInterest,
        budgetRange,
        desiredTimeline,
        message,
        preferredContactMethod,
        source,
        currentLevel,
        schedulePreference,
        company_website_url, // Honeypot field
        _formStartedAt       // Bot timing detection
      } = req.body;

      // 1. Honeypot check: Bots routinely fill all available inputs
      if (company_website_url && company_website_url.trim().length > 0) {
        console.warn(`[Anti-Spam] Dropped honeypot submission from IP ${req.ip}`);
        // Return 201 dummy response to not alert bot author
        return successResponse(res, null, 'Thank you! Your message has been received.', 201);
      }

      // 2. Submission speed check (< 2 seconds is superhuman/automated)
      if (_formStartedAt && typeof _formStartedAt === 'number') {
        const elapsedMs = Date.now() - _formStartedAt;
        if (elapsedMs < 2000) {
          console.warn(`[Anti-Spam] Dropped rapid submission (${elapsedMs}ms) from IP ${req.ip}`);
          return successResponse(res, null, 'Thank you! Your message has been received.', 201);
        }
      }

      const isWaitlist = serviceInterest === 'TRAINING_WAITLIST' || source === 'training-page';

      // 3. Persist the inquiry into PostgreSQL
      const inquiry = await prisma.inquiry.create({
        data: {
          name,
          email,
          phone: phone || null,
          businessName: businessName || (currentLevel ? `Level: ${currentLevel}` : null),
          serviceInterest: isWaitlist ? 'TRAINING_WAITLIST' : serviceInterest,
          budgetRange: budgetRange || 'N/A (Waitlist)',
          desiredTimeline: desiredTimeline || schedulePreference || 'First Cohort',
          message,
          preferredContactMethod: preferredContactMethod || (phone ? 'WhatsApp' : 'Email'),
          status: 'NEW',
          notes: isWaitlist
            ? `[Source: ${source || 'training-page'}] Level: ${currentLevel || 'N/A'} | Schedule: ${schedulePreference || 'Flexible'}`
            : null,
          ipAddress: req.ip || req.headers['x-forwarded-for'] || null,
          userAgent: req.headers['user-agent'] || null
        }
      });

      // 4. Queue notification work through BullMQ / Redis
      await enqueueInquiryEmails(inquiry);

      return successResponse(
        res,
        { id: inquiry.id },
        'Thank you! Your inquiry has been received. I will review it and reply within 24 hours.',
        201
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: List inquiries with optional status filter
   */
  static async getInquiries(req, res, next) {
    try {
      const { status, search } = req.query;

      const where = {};
      if (status && status !== 'ALL') {
        where.status = status;
      }
      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { businessName: { contains: search, mode: 'insensitive' } }
        ];
      }

      const inquiries = await prisma.inquiry.findMany({
        where,
        orderBy: { createdAt: 'desc' }
      });

      return successResponse(res, inquiries);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: Get single inquiry by ID
   */
  static async getInquiryById(req, res, next) {
    try {
      const { id } = req.params;
      const inquiry = await prisma.inquiry.findUnique({ where: { id } });

      if (!inquiry) {
        return errorResponse(res, 'Inquiry not found', 404, 'NOT_FOUND');
      }

      return successResponse(res, inquiry);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: Update inquiry status or private notes
   */
  static async updateInquiry(req, res, next) {
    try {
      const { id } = req.params;
      const { status, notes } = req.body;

      const updated = await prisma.inquiry.update({
        where: { id },
        data: {
          ...(status ? { status } : {}),
          ...(notes !== undefined ? { notes } : {})
        }
      });

      return successResponse(res, updated, 'Inquiry updated successfully');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: Delete inquiry
   */
  static async deleteInquiry(req, res, next) {
    try {
      const { id } = req.params;
      await prisma.inquiry.delete({ where: { id } });
      return successResponse(res, null, 'Inquiry deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}
