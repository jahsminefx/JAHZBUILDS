import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { successResponse, errorResponse } from '../utils/response.js';

function getCookieOptions() {
  const isProduction = env.NODE_ENV === 'production';

  let isCrossOrigin = false;
  try {
    if (env.CLIENT_URL && env.API_URL) {
      isCrossOrigin = new URL(env.CLIENT_URL).origin !== new URL(env.API_URL).origin;
    }
  } catch {
    isCrossOrigin = false;
  }

  const secure = env.COOKIE_SECURE !== undefined ? env.COOKIE_SECURE : isProduction;
  const sameSite = isProduction && isCrossOrigin && !env.COOKIE_DOMAIN ? 'none' : 'lax';

  return {
    httpOnly: true,
    secure,
    sameSite,
    domain: env.COOKIE_DOMAIN || undefined
  };
}

export class AuthController {
  static async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // Find user
      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() }
      });

      if (!user) {
        // Generic failure message to prevent account enumeration
        return errorResponse(res, 'Invalid email or password', 401, 'INVALID_CREDENTIALS');
      }

      // Check password
      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return errorResponse(res, 'Invalid email or password', 401, 'INVALID_CREDENTIALS');
      }

      // Generate JWT
      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      // Set HttpOnly Cookie
      res.cookie('token', token, {
        ...getCookieOptions(),
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });

      return successResponse(res, {
        token, // Included for authorization header fallback
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }, 'Login successful');
    } catch (error) {
      next(error);
    }
  }

  static async logout(req, res) {
    res.clearCookie('token', getCookieOptions());
    return successResponse(res, null, 'Logged out successfully');
  }

  static async me(req, res) {
    return successResponse(res, { user: req.user }, 'Current user profile');
  }
}
