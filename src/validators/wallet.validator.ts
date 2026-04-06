import Joi from 'joi';

export const fundSchema = Joi.object({
  amount: Joi.number().positive().required(),
});

export const transferSchema = Joi.object({
  amount: Joi.number().positive().required(),
  recipientUserId: Joi.number().integer().positive().required(),
});

export const withdrawSchema = Joi.object({
  amount: Joi.number().positive().required(),
});
