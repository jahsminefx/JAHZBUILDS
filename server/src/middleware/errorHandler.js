import { errorResponse } from '../utils/response.js';
import { env } from '../config/env.js';

export function errorHandler(err, req, res, next) {
  // Prevent double reply if headers sent
  if (res.headersSent) {
    return next(err);
  }

  // Handle malformed JSON body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return errorResponse(res, 'Malformed JSON payload in request body', 400, 'BAD_REQUEST');
  }

  // Handle Prisma Unique Constraint Violation (P2002)
  if (err.code === 'P2002') {
    const fields = err.meta?.target ? err.meta.target.join(', ') : 'field';
    return errorResponse(res, `A record with this ${fields} already exists`, 409, 'CONFLICT');
  }

  // Handle Prisma Record Not Found (P2025)
  if (err.code === 'P2025') {
    return errorResponse(res, 'The requested record was not found', 404, 'NOT_FOUND');
  }

  // Handle Zod Validation Errors
  if (err.name === 'ZodError') {
    const details = err.errors.map(e => ({
      field: e.path.join('.'),
      message: e.message
    }));
    return errorResponse(res, 'Validation failed', 400, 'VALIDATION_ERROR', details);
  }

  console.error('[Unhandled Exception]:', err);

  const message = env.NODE_ENV === 'production' 
    ? 'An internal server error occurred' 
    : err.message || 'Internal Server Error';

  return errorResponse(res, message, 500, 'INTERNAL_SERVER_ERROR');
}
