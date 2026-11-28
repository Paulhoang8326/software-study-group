import { env } from '../config/env.js';

const mapSqlServerError = (err) => {
  switch (err.number) {
    case 2627:
    case 2601:
      return { statusCode: 409, message: 'Duplicate value violates unique or primary key constraint' };
    case 547:
      return { statusCode: 400, message: 'Foreign key constraint violation' };
    case 241:
    case 242:
    case 8114:
      return { statusCode: 400, message: 'Invalid data type or date format' };
    case 2628:
    case 8152:
      return { statusCode: 400, message: 'Input value exceeds maximum column length' };
    default:
      break;
  }

  if (['ESOCKET', 'ELOGIN', 'ETIMEOUT'].includes(err.code)) {
    return { statusCode: 503, message: 'Unable to connect to SQL Server' };
  }

  return null;
};

export const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err);

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Internal Server Error';

  if (err instanceof SyntaxError && err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON in request body';
  }

  const sqlError = mapSqlServerError(err);
  if (sqlError) {
    statusCode = sqlError.statusCode;
    message = sqlError.message;
  }

  if (statusCode === 500 && env.nodeEnv !== 'development') {
    message = 'Internal Server Error';
  }

  res.status(statusCode).json({
    status: 'error',
    message,
    ...(env.nodeEnv === 'development' && { stack: err.stack }),
  });
};
