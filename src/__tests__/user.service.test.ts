import { UserService } from '../services/user.service';
import { AdjutorService } from '../services/adjutor.service';
import db from '../db';
import bcrypt from 'bcryptjs';

// Mock the entire db module and AdjutorService
jest.mock('../db', () => {
  const mockTrx = jest.fn();
  return Object.assign(
    jest.fn(() => ({
      where: jest.fn().mockReturnValue({ first: jest.fn().mockResolvedValue(null) }),
    })),
    {
      transaction: jest.fn(),
      // Allow calling db('table') directly
    },
  );
});

jest.mock('../services/adjutor.service');
jest.mock('bcryptjs');

const mockDb = db as unknown as jest.Mock & { transaction: jest.Mock };
const mockAdjutor = AdjutorService as jest.Mocked<typeof AdjutorService>;
const mockBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

describe('UserService', () => {
  afterEach(() => jest.clearAllMocks());

  describe('registerUser', () => {
    const userData = {
      email: 'john@example.com',
      password: 'password123',
      first_name: 'John',
      last_name: 'Doe',
    };

    it('throws if the user is on the Adjutor blacklist', async () => {
      mockAdjutor.isBlacklisted.mockResolvedValue(true);

      await expect(UserService.registerUser(userData)).rejects.toThrow('User is blacklisted');
      expect(mockAdjutor.isBlacklisted).toHaveBeenCalledWith(userData.email);
    });

    it('throws if the email already exists', async () => {
      mockAdjutor.isBlacklisted.mockResolvedValue(false);

      // db('users').where().first() returns an existing user
      mockDb.mockReturnValue({
        where: jest.fn().mockReturnValue({
          first: jest.fn().mockResolvedValue({ id: 99, email: userData.email }),
        }),
      });

      await expect(UserService.registerUser(userData)).rejects.toThrow('Email already exists');
    });

    it('registers a user and provisions a wallet atomically', async () => {
      mockAdjutor.isBlacklisted.mockResolvedValue(false);

      // No existing user
      mockDb.mockReturnValue({
        where: jest.fn().mockReturnValue({
          first: jest.fn().mockResolvedValue(null),
        }),
      });

      (mockBcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');

      // Mock transaction
      const mockTrxFn = jest.fn();
      mockTrxFn.mockImplementation((table: string) => {
        if (table === 'users') return { insert: jest.fn().mockResolvedValue([1]) };
        if (table === 'wallets') return { insert: jest.fn().mockResolvedValue([1]) };
      });

      mockDb.transaction = jest.fn().mockImplementation(async (cb) => cb(mockTrxFn));

      const result = await UserService.registerUser(userData);

      expect(result.id).toBe(1);
      expect(result.email).toBe(userData.email);
      expect(result.first_name).toBe(userData.first_name);
      expect(mockDb.transaction).toHaveBeenCalled();
    });
  });
});
