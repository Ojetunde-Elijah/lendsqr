import bcrypt from 'bcryptjs';
import db from '../db';
import { AdjutorService } from './adjutor.service';

export class UserService {
  static async registerUser(userData: {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
  }) {
    const { email, password, first_name, last_name } = userData;

    const isBlacklisted = await AdjutorService.isBlacklisted(email);
    if (isBlacklisted) {
      throw new Error('User is blacklisted');
    }

    const existingUser = await db('users').where({ email }).first();
    if (existingUser) {
      throw new Error('Email already exists');
    }

    const password_hash = await bcrypt.hash(password, 10);

    return await db.transaction(async (trx) => {
      const [userId] = await trx('users').insert({
        email,
        password_hash,
        first_name,
        last_name,
      });

      await trx('wallets').insert({
        user_id: userId,
        balance: 0.0,
        currency: 'NGN',
      });

      return { id: userId, email, first_name, last_name };
    });
  }
}
