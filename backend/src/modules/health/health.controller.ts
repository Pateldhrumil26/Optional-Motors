import { Request, Response } from 'express';
import mongoose from 'mongoose';

export const getHealth = (_req: Request, res: Response): void => {
  const dbReady = mongoose.connection.readyState === 1;
  res.success(
    {
      status: 'ok',
      uptime: Math.round(process.uptime()),
      database: dbReady ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    },
    'Optional Motors API is healthy',
  );
};
