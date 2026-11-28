import { testConnection } from '../db/pool.js';

export const getHealth = async (req, res, next) => {
  try {
    await testConnection();
    res.status(200).json({
      status: 'ok',
      message: 'API and database are running',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
