import { Request, Response, NextFunction } from 'express';

const CLIENT_ERRORS: Record<string, number> = {
  'User is blacklisted': 403,
  'Email already exists': 409,
  'Wallet not found': 404,
  'Wallets not found for transfer': 404,
  'Insufficient funds': 400,
  'Amount must be greater than 0': 400,
  'Cannot transfer to yourself': 400,
};

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(`[Error] ${req.method} ${req.path} — ${err.message}`);

  if (err.isJoi) {
    return res.status(400).json({ error: err.details[0].message });
  }

  if (err.message && CLIENT_ERRORS[err.message] !== undefined) {
    return res.status(CLIENT_ERRORS[err.message]).json({ error: err.message });
  }

  return res.status(500).json({ error: 'Internal server error' });
};
