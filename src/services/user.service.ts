import bcrypt from 'bcryptjs';
import db from '../db';
import { AdjutorService } from './adjutor.service';

export class UserService {
  /**
   * Registers a new user and provisions a wallet.
   * Throws if the email is already taken or if the user is blacklisted.
   */
  static async registerUser(userData: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
  }) {
    const { email, password, first_name, last_name } = userData;

    // Check Adjutor Karma blacklist before anything else
    const isBlacklisted = await AdjutorService.isBlacklisted(email);
    if (isBlacklisted) {
      throw new Error('User is blacklisted');
    }

    // Duplicate email guard — business rule belongs in the service, not the controller
    const existingUser = await db('users').where({ email }).first();
    if (existingUser) {
      throw new Error('Email already exists');
    }

    const password_hash = await bcrypt.hash(password, 10);

    return await db.transaction(async (trx) => {
      // Create user record
      const [userId] = await trx('users').insert({
        email,
        password_hash,
        first_name,
        last_name,
      });

      // Provision a wallet immediately upon registration
      await trx('wallets').insert({
        user_id: userId,
        balance: 0.0,
        currency: 'NGN',
      });

      return { id: userId, email, first_name, last_name };
    });
  }
}
