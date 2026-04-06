import { WalletService } from '../services/wallet.service';
import db from '../db';

jest.mock('../db', () => ({
  transaction: jest.fn(),
}));

// --------------------------------------------------------------
// Helpers
// --------------------------------------------------------------

/**
 * Builds a mock Knex transaction function whose table calls return
 * the wallet rows provided and record any updates/inserts.
 */
function buildMockTrx(wallets: Record<number, { id: number; user_id: number; balance: string }>) {
  const mockTrx = jest.fn();

  const mockInsert = jest.fn().mockResolvedValue([1]);

  const mockWhere = jest.fn().mockImplementation((condition) => {
    const userId = condition.user_id;
    const walletId = condition.id;

    // Lookup by user_id (for read)
    if (userId !== undefined) {
      return {
        forUpdate: jest.fn().mockReturnValue({
          first: jest.fn().mockResolvedValue(wallets[userId]),
        }),
        update: jest.fn().mockResolvedValue(1),
      };
    }

    // Lookup by id (for update)
    if (walletId !== undefined) {
      return {
        update: jest.fn().mockResolvedValue(1),
      };
    }

    return { first: jest.fn().mockResolvedValue(null) };
  });

  mockTrx.mockImplementation((tableName: string) => {
    if (tableName === 'wallets') return { where: mockWhere };
    if (tableName === 'transactions') return { insert: mockInsert };
  });

  return mockTrx;
}

function mockTransaction(mockTrx: jest.Mock) {
  (db.transaction as jest.Mock).mockImplementation(async (callback) => callback(mockTrx));
}

// --------------------------------------------------------------

describe('WalletService', () => {
  afterEach(() => jest.clearAllMocks());

  // ============================================================
  // fundWallet
  // ============================================================
  describe('fundWallet', () => {
    it('throws if amount is zero', async () => {
      await expect(WalletService.fundWallet(1, 0)).rejects.toThrow('Amount must be greater than 0');
    });

    it('throws if amount is negative', async () => {
      await expect(WalletService.fundWallet(1, -100)).rejects.toThrow(
        'Amount must be greater than 0',
      );
    });

    it('throws if wallet does not exist', async () => {
      const mockTrx = jest.fn().mockImplementation(() => ({
        where: jest.fn().mockReturnValue({
          forUpdate: jest.fn().mockReturnValue({ first: jest.fn().mockResolvedValue(null) }),
        }),
      }));
      mockTransaction(mockTrx);

      await expect(WalletService.fundWallet(99, 500)).rejects.toThrow('Wallet not found');
    });

    it('funds a wallet and returns the correct new balance', async () => {
      const mockTrx = buildMockTrx({ 1: { id: 1, user_id: 1, balance: '1000.00' } });
      mockTransaction(mockTrx);

      const result = await WalletService.fundWallet(1, 500);

      expect(result.amount).toBe(500);
      expect(result.newBalance).toBe(1500);
      expect(result).toHaveProperty('reference');
      expect(typeof result.reference).toBe('string');
    });
  });

  // ============================================================
  // transferFunds
  // ============================================================
  describe('transferFunds', () => {
    it('throws if amount is zero', async () => {
      await expect(WalletService.transferFunds(1, 2, 0)).rejects.toThrow(
        'Amount must be greater than 0',
      );
    });

    it('throws if sender and recipient are the same user', async () => {
      await expect(WalletService.transferFunds(1, 1, 500)).rejects.toThrow(
        'Cannot transfer to yourself',
      );
    });

    it('throws if sender has insufficient funds', async () => {
      const mockTrx = buildMockTrx({
        1: { id: 1, user_id: 1, balance: '100.00' },
        2: { id: 2, user_id: 2, balance: '500.00' },
      });
      mockTransaction(mockTrx);

      await expect(WalletService.transferFunds(1, 2, 500)).rejects.toThrow('Insufficient funds');
    });

    it('throws if either wallet does not exist', async () => {
      const mockTrx = jest.fn().mockImplementation(() => ({
        where: jest.fn().mockReturnValue({
          forUpdate: jest.fn().mockReturnValue({ first: jest.fn().mockResolvedValue(null) }),
        }),
      }));
      mockTransaction(mockTrx);

      await expect(WalletService.transferFunds(1, 2, 100)).rejects.toThrow(
        'Wallets not found for transfer',
      );
    });

    it('transfers funds and returns the correct sender balance', async () => {
      const mockTrx = buildMockTrx({
        1: { id: 1, user_id: 1, balance: '2000.00' },
        2: { id: 2, user_id: 2, balance: '500.00' },
      });
      mockTransaction(mockTrx);

      const result = await WalletService.transferFunds(1, 2, 500);

      expect(result.amount).toBe(500);
      expect(result.balance).toBe(1500); // 2000 - 500
      expect(result).toHaveProperty('reference');
    });
  });

  // ============================================================
  // withdrawFunds
  // ============================================================
  describe('withdrawFunds', () => {
    it('throws if amount is zero', async () => {
      await expect(WalletService.withdrawFunds(1, 0)).rejects.toThrow(
        'Amount must be greater than 0',
      );
    });

    it('throws if amount is negative', async () => {
      await expect(WalletService.withdrawFunds(1, -50)).rejects.toThrow(
        'Amount must be greater than 0',
      );
    });

    it('throws if wallet does not exist', async () => {
      const mockTrx = jest.fn().mockImplementation(() => ({
        where: jest.fn().mockReturnValue({
          forUpdate: jest.fn().mockReturnValue({ first: jest.fn().mockResolvedValue(null) }),
        }),
      }));
      mockTransaction(mockTrx);

      await expect(WalletService.withdrawFunds(99, 100)).rejects.toThrow('Wallet not found');
    });

    it('throws if balance is insufficient', async () => {
      const mockTrx = buildMockTrx({ 1: { id: 1, user_id: 1, balance: '50.00' } });
      mockTransaction(mockTrx);

      await expect(WalletService.withdrawFunds(1, 200)).rejects.toThrow('Insufficient funds');
    });

    it('withdraws funds and returns the correct new balance', async () => {
      const mockTrx = buildMockTrx({ 1: { id: 1, user_id: 1, balance: '1000.00' } });
      mockTransaction(mockTrx);

      const result = await WalletService.withdrawFunds(1, 300);

      expect(result.amount).toBe(300);
      expect(result.newBalance).toBe(700); // 1000 - 300
      expect(result).toHaveProperty('reference');
    });
  });
});
