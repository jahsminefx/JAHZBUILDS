import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { errorResponse } from '../utils/response.js';
import { prisma } from '../config/prisma.js';

export async function authenticate(req, res, next) {
  try {
    let token = null;

    // Check HttpOnly Cookie
    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    } 
    // Fallback to Authorization Header
    else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return errorResponse(res, 'Authentication required', 401, 'UNAUTHORIZED');
    }

    const decoded = jwt.verify(token, env.JWT_SECRET);
    
    // Fetch active user from database to ensure not revoked
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, name: true, role: true }
    });

    if (!user) {
      return errorResponse(res, 'User session no longer valid', 401, 'UNAUTHORIZED');
    }

    req.user = user;
    next();
  } catch (err) {
    return errorResponse(res, 'Invalid or expired session token', 401, 'UNAUTHORIZED');
  }
}
