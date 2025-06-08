import Cors from 'cors';

/**
 * CORS configuration for API routes
 * Allows requests from specified origins with credentials support
 */
const getCorsOrigins = () => {
  if (process.env.NODE_ENV === 'development') {
    return ['http://localhost:3000'];
  }

  if (!process.env.CORS_ALLOWED_ORIGINS) {
    console.warn('CORS_ALLOWED_ORIGINS not set, defaulting to localhost');
    return ['http://localhost:3000'];
  }

  return process.env.CORS_ALLOWED_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin); // Remove empty strings
};

const corsOptions = {
  origin: (origin, callback) => {
    // Get allowed origins from environment variables
    const allowedOrigins = getCorsOrigins();

    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) {
      return callback(null, true);
    }

    // Check if origin is allowed
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      const error = new Error(`Origin ${origin} not allowed by CORS policy`);
      error.status = 403;
      callback(error);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['X-CSRF-Token', 'X-Requested-With', 'Accept', 'Accept-Version', 'Content-Length', 'Content-MD5', 'Content-Type', 'Date', 'X-Api-Version', 'Authorization'],
};

const cors = Cors(corsOptions);

/**
 * Initialize CORS middleware for API routes
 * @param {Function} handler - The API route handler function
 * @returns {Function} - Wrapped handler with CORS support
 */
export function initCors(handler) {
  return async (req, res) => {
    try {
      return new Promise((resolve, reject) => {
        cors(req, res, (result) => {
          if (result instanceof Error) {
            console.error('CORS Error:', result.message);
            res.status(result.status || 500).json({
              error: 'CORS Error',
              message: result.message,
            });
            return reject(result);
          }
          return resolve(handler(req, res));
        });
      });
    } catch (error) {
      console.error('Unexpected error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'An unexpected error occurred',
      });
    }
  };
}
