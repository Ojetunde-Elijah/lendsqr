import { Request, Response, NextFunction } from 'express';
import { WalletService } from '../services/wallet.service';
import Joi from 'joi';

export class WalletController {
  /**
   * Fund wallet
   */
  static async fund(req: Request, res: Response, next: NextFunction) {
    try {
      const schema = Joi.object({
        amount: Joi.number().positive().required(),
      });

      const { error, value } = schema.validate(req.body);
      if (error) throw error;

      const userId = (req as any).user.userId;
      const result = await WalletService.fundWallet(userId, value.amount);

      res.status(200).json({
        message: 'Wallet funded successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Transfer funds to another user
   */
  static async transfer(req: Request, res: Response, next: NextFunction) {
    try {
      const schema = Joi.object({
        amount: Joi.number().positive().required(),
        recipientUserId: Joi.number().integer().positive().required(),
      });

      const { error, value } = schema.validate(req.body);
      if (error) throw error;

      const senderUserId = (req as any).user.userId;
      const result = await WalletService.transferFunds(senderUserId, value.recipientUserId, value.amount);

      res.status(200).json({
        message: 'Funds transferred successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Withdraw funds
   */
  static async withdraw(req: Request, res: Response, next: NextFunction) {
    try {
      const schema = Joi.object({
        amount: Joi.number().positive().required(),
      });

      const { error, value } = schema.validate(req.body);
      if (error) throw error;

      const userId = (req as any).user.userId;
      const result = await WalletService.withdrawFunds(userId, value.amount);

      res.status(200).json({
        message: 'Funds withdrawn successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
