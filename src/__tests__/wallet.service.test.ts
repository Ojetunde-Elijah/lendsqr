import { WalletService } from '../services/wallet.service';
import db from '../db';

jest.mock('../db', () => ({
  transaction: jest.fn(),
}));

describe('WalletService', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('fundWallet', () => {
    it('should throw an error if amount is 0 or less', async () => {
      await expect(WalletService.fundWallet(1, 0)).rejects.toThrow('Amount must be greater than 0');
      await expect(WalletService.fundWallet(1, -100)).rejects.toThrow('Amount must be greater than 0');
    });

    it('should fund a wallet successfully', async () => {
      const mockTrx = jest.fn();
      (db.transaction as jest.Mock).mockImplementation(async (callback) => {
        return await callback(mockTrx);
      });

      const mockWhere = jest.fn().mockReturnValue({
        forUpdate: jest.fn().mockReturnValue({
          first: jest.fn().mockResolvedValue({ id: 1, user_id: 1, balance: '1000.00' }),
        }),
        update: jest.fn().mockResolvedValue(1),
      });

      const mockInsert = jest.fn().mockResolvedValue([1]);

      (mockTrx as any).mockImplementation((tableName: string) => {
        if (tableName === 'wallets') {
          return { where: mockWhere };
        }
        if (tableName === 'transactions') {
          return { insert: mockInsert };
        }
      });

      const result = await WalletService.fundWallet(1, 500);

      expect(result.amount).toBe(500);
      expect(result.newBalance).toBe(1500); // 1000 + 500
      expect(result).toHaveProperty('reference');
    });
  });

  describe('transferFunds', () => {
    it('should throw an error if amount is 0 or less', async () => {
      await expect(WalletService.transferFunds(1, 2, 0)).rejects.toThrow('Amount must be greater than 0');
    });

    it('should throw an error if sender and recipient are the same', async () => {
      await expect(WalletService.transferFunds(1, 1, 500)).rejects.toThrow('Cannot transfer to yourself');
    });

    it('should transfer funds successfully', async () => {
      const mockTrx = jest.fn();
      (db.transaction as jest.Mock).mockImplementation(async (callback) => {
        return await callback(mockTrx);
      });

      const mockWallets = {
        1: { id: 1, user_id: 1, balance: '2000.00' },
        2: { id: 2, user_id: 2, balance: '500.00' }
      };

      const mockWhere = jest.fn().mockImplementation((condition) => {
        return {
          forUpdate: jest.fn().mockReturnValue({
            first: jest.fn().mockResolvedValue(mockWallets[condition.user_id as 1 | 2]),
          }),
          update: jest.fn().mockResolvedValue(1),
        };
      });

      const mockInsert = jest.fn().mockResolvedValue([1]);

      (mockTrx as any).mockImplementation((tableName: string) => {
        if (tableName === 'wallets') {
          return { where: mockWhere };
        }
        if (tableName === 'transactions') {
          return { insert: mockInsert };
        }
      });

      const result = await WalletService.transferFunds(1, 2, 500);

      expect(result.amount).toBe(500);
      expect(result.balance).toBe(1500); // 2000 - 500
    });
  });
});
