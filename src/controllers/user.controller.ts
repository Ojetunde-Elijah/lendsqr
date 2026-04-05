import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import jwt from 'jsonwebtoken';
import config from '../config';
import Joi from 'joi';
import bcrypt from 'bcryptjs';
import db from '../db';

export class UserController {
  /**
   * Register a new user
   */
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const schema = Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().min(6).required(),
        first_name: Joi.string().required(),
        last_name: Joi.string().required(),
      });

      const { error, value } = schema.validate(req.body);
      if (error) throw error;

      // Check if email exists
      const existingUser = await db('users').where({ email: value.email }).first();
      if (existingUser) {
        return res.status(400).json({ error: 'Email already exists' });
      }

      const user = await UserService.registerUser(value);

      // Faux token-based authentication (generate token upon register)
      const token = jwt.sign({ userId: user.id, email: user.email }, config.jwtSecret, { expiresIn: '1d' });

      res.status(201).json({
        message: 'User registered successfully',
        data: { user, token },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Faux Login to get token
   */
  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const schema = Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().required(),
      });

      const { error, value } = schema.validate(req.body);
      if (error) throw error;

      const user = await db('users').where({ email: value.email }).first();
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      const isMatch = await bcrypt.compare(value.password, user.password_hash);
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      const token = jwt.sign({ userId: user.id, email: user.email }, config.jwtSecret, { expiresIn: '1d' });

      res.status(200).json({
        message: 'Login successful',
        data: { token },
      });
    } catch (error) {
      next(error);
    }
  }
}
