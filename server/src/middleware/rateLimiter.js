import rateLimit from 'express-rate-limit';
import { errorResponse } from '../utils/response.js';

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(res, 'Too many requests, please try again later', 429, 'RATE_LIMIT_EXCEEDED');
  }
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 attempts
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(res, 'Too many login attempts, please try again after 15 minutes', 429, 'AUTH_RATE_LIMIT');
  }
});

export const inquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 inquiries per hour per IP
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return errorResponse(res, 'You have submitted several inquiries recently. Please wait before submitting another or contact me directly via email.', 429, 'INQUIRY_RATE_LIMIT');
  }
});
