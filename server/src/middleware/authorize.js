import { errorResponse } from '../utils/response.js';

export function authorizeRole(roles = ['ADMIN']) {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication required', 401, 'UNAUTHORIZED');
    }

    if (!roles.includes(req.user.role)) {
      return errorResponse(res, 'Access denied: insufficient permissions', 403, 'FORBIDDEN');
    }

    next();
  };
}
