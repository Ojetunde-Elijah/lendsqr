import bcrypt from 'bcryptjs';
import db from '../db';
import { AdjutorService } from './adjutor.service';

export class UserService {
  /**
   * Registers a new user and provisions a wallet
   */
  static async registerUser(userData: any) {
    const { email, password, first_name, last_name } = userData;

    // Check Adjutor Karma
    const isBlacklisted = await AdjutorService.isBlacklisted(email);
    if (isBlacklisted) {
      throw new Error('User is blacklisted');
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    return await db.transaction(async (trx) => {
      // Create user
      const [userId] = await trx('users').insert({
        email,
        password_hash,
        first_name,
        last_name,
      });

      // Provision wallet
      await trx('wallets').insert({
        user_id: userId,
        balance: 0.0,
        currency: 'NGN',
      });

      return { id: userId, email, first_name, last_name };
    });
  }
}
