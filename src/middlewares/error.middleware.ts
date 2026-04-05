import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err.message);

  if (err.message === 'User is blacklisted') {
    return res.status(403).json({ error: 'Registration denied: User is blacklisted' });
  }

  if (err.message === 'Wallet not found' || err.message === 'Wallets not found for transfer') {
    return res.status(404).json({ error: err.message });
  }

  if (err.message === 'Insufficient funds' || err.message === 'Amount must be greater than 0' || err.message === 'Cannot transfer to yourself') {
    return res.status(400).json({ error: err.message });
  }

  // Handle Joi validation errors
  if (err.isJoi) {
    return res.status(400).json({ error: err.details[0].message });
  }

  return res.status(500).json({ error: 'Internal server error' });
};
