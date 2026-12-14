import { z } from 'zod';
import { INQUIRY_STATUS_LIST } from '../../../shared/constants.js';

export * from '../../../shared/constants.js';

// Contact / Inquiry & Training Waitlist Form Validation Schema
export const inquirySchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100, 'Name is too long'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim().max(30, 'Phone number is too long').optional().or(z.literal('')),
  businessName: z.string().trim().max(100, 'Business name is too long').optional().or(z.literal('')),
  serviceInterest: z.string().trim().min(1, 'Please select a service interest'),
  budgetRange: z.string().trim().optional().or(z.literal('')).default('N/A (Waitlist)'),
  desiredTimeline: z.string().trim().optional().or(z.literal('')).default('First Cohort'),
  message: z.string().trim().min(5, 'Please share a brief message (at least 5 characters)').max(3000, 'Message is too long'),
  preferredContactMethod: z.string().trim().default('Email'),
  
  // Waitlist-specific metadata fields
  source: z.string().trim().optional(),
  currentLevel: z.string().trim().optional(),
  schedulePreference: z.string().trim().optional(),

  // Anti-spam honeypot (must be empty)
  company_website_url: z.string().optional().or(z.literal('')),
  
  // Form initiation timestamp for bot detection (< 2s flagged as bot)
  _formStartedAt: z.number().optional()
});

// Admin Auth Schema
export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

// Project Image Schema
export const projectImageSchema = z.object({
  id: z.string().optional(),
  url: z.string().min(1, 'Image URL is required'),
  publicId: z.string().optional().default(''),
  caption: z.string().optional().nullable().default(''),
  order: z.number().int().optional().default(0)
});

// Project / Case Study Schema
export const projectSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(150),
  slug: z.string().trim().min(2, 'Slug is required').max(150).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric with hyphens'),
  shortDescription: z.string().trim().min(5, 'Short description is required').max(250),
  overview: z.string().trim().min(10, 'Overview is required'),
  challenge: z.string().trim().min(10, 'Challenge is required'),
  solution: z.string().trim().min(10, 'Solution is required'),
  outcome: z.string().trim().min(5, 'Outcome is required'),
  technologies: z.array(z.string().trim()).min(1, 'Add at least one technology'),
  coverImage: z.string().min(1, 'Cover image is required'),
  coverImageId: z.string().optional().nullable().default(''),
  liveUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')).nullable(),
  repositoryUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')).nullable(),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  order: z.number().int().default(0),
  publishedAt: z.string().datetime().optional().nullable(),
  images: z.array(projectImageSchema).optional().default([])
});

// Service Schema
export const serviceSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(100),
  slug: z.string().trim().min(2, 'Slug is required').max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric with hyphens'),
  shortDescription: z.string().trim().min(5, 'Short description is required').max(200),
  description: z.string().trim().min(10, 'Full description is required'),
  deliverables: z.array(z.string().trim()).min(1, 'Add at least one deliverable'),
  icon: z.string().optional().nullable(),
  order: z.number().int().default(0),
  published: z.boolean().default(true)
});

// Testimonial Schema
export const testimonialSchema = z.object({
  clientName: z.string().trim().min(2, 'Client name is required').max(100),
  clientRole: z.string().trim().min(2, 'Client role is required').max(100),
  company: z.string().trim().min(1, 'Company is required').max(100),
  avatarUrl: z
    .string()
    .refine(
      (val) => !val || val.startsWith('/uploads/') || /^https?:\/\/.+/.test(val),
      'Avatar must be a valid URL or uploaded asset path'
    )
    .optional()
    .or(z.literal(''))
    .nullable(),
  avatarId: z.string().optional().nullable(),
  content: z.string().trim().min(10, 'Content must be at least 10 characters').max(1000),
  rating: z.number().int().min(1).max(5).default(5),
  featured: z.boolean().default(true),
  order: z.number().int().default(0)
});

// Inquiry Update Schema (Admin)
export const updateInquirySchema = z.object({
  status: z.enum(INQUIRY_STATUS_LIST).optional(),
  notes: z.string().optional().nullable()
});

// Site Settings Schema
export const siteSettingsSchema = z.record(z.string(), z.string());
