import { Request, Response, NextFunction } from 'express';
import { WalletService } from '../services/wallet.service';
import { fundSchema, transferSchema, withdrawSchema } from '../validators/wallet.validator';

export class WalletController {
  /**
   * Fund authenticated user's wallet
   */
  static async fund(req: Request, res: Response, next: NextFunction) {
    try {
      const { error, value } = fundSchema.validate(req.body);
      if (error) throw error;

      const userId = req.user!.userId;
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
   * Transfer funds from authenticated user's wallet to another user
   */
  static async transfer(req: Request, res: Response, next: NextFunction) {
    try {
      const { error, value } = transferSchema.validate(req.body);
      if (error) throw error;

      const senderUserId = req.user!.userId;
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
   * Withdraw funds from authenticated user's wallet
   */
  static async withdraw(req: Request, res: Response, next: NextFunction) {
    try {
      const { error, value } = withdrawSchema.validate(req.body);
      if (error) throw error;

      const userId = req.user!.userId;
      const result = await WalletService.withdrawFunds(userId, value.amount);

      res.status(200).json({
        message: 'Funds withdrawn successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get authenticated user's wallet balance
   */
  static async getBalance(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const result = await WalletService.getBalance(userId);

      res.status(200).json({
        message: 'Wallet balance retrieved successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
