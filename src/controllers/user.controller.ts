import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import jwt from 'jsonwebtoken';
import config from '../config';
import bcrypt from 'bcryptjs';
import db from '../db';
import { registerSchema, loginSchema } from '../validators/user.validator';

export class UserController {
  /**
   * Register a new user
   */
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { error, value } = registerSchema.validate(req.body);
      if (error) throw error;

      const user = await UserService.registerUser(value);

      // Faux token-based authentication: generate token upon registration
      const token = jwt.sign({ userId: user.id, email: user.email }, config.jwtSecret, {
        expiresIn: '1d',
      });

      res.status(201).json({
        message: 'User registered successfully',
        data: { user, token },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Faux login to obtain a JWT token
   */
  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { error, value } = loginSchema.validate(req.body);
      if (error) throw error;

      const user = await db('users').where({ email: value.email }).first();
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      const isMatch = await bcrypt.compare(value.password, user.password_hash);
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      const token = jwt.sign({ userId: user.id, email: user.email }, config.jwtSecret, {
        expiresIn: '1d',
      });

      res.status(200).json({
        message: 'Login successful',
        data: { token },
      });
    } catch (error) {
      next(error);
    }
  }
}
