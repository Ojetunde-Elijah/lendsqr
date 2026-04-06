import crypto from 'crypto';
import db from '../db';

export class WalletService {
  /**
   * Generates a unique transaction reference
   */
  private static generateReference(): string {
    return crypto.randomBytes(8).toString('hex');
  }

  /**
   * Returns the current balance of a user's wallet
   */
  static async getBalance(userId: number) {
    const wallet = await db('wallets').where({ user_id: userId }).first();
    if (!wallet) throw new Error('Wallet not found');
    return {
      balance: parseFloat(wallet.balance),
      currency: wallet.currency,
    };
  }

  /**
   * Fund a user's wallet
   */
  static async fundWallet(userId: number, amount: number) {
    if (amount <= 0) throw new Error('Amount must be greater than 0');

    return await db.transaction(async (trx) => {
      const wallet = await trx('wallets').where({ user_id: userId }).forUpdate().first();
      if (!wallet) throw new Error('Wallet not found');

      const newBalance = parseFloat(wallet.balance) + amount;

      await trx('wallets').where({ id: wallet.id }).update({ balance: newBalance });

      const reference = this.generateReference();
      await trx('transactions').insert({
        wallet_id: wallet.id,
        type: 'FUND',
        amount,
        reference,
        status: 'SUCCESS',
      });

      return { reference, amount, newBalance };
    });
  }

  /**
   * Transfer funds from one wallet to another.
   * Rows are locked in a consistent order (smaller user_id first) to prevent deadlocks.
   */
  static async transferFunds(senderUserId: number, recipientUserId: number, amount: number) {
    if (amount <= 0) throw new Error('Amount must be greater than 0');
    if (senderUserId === recipientUserId) throw new Error('Cannot transfer to yourself');

    return await db.transaction(async (trx) => {
      // Lock rows in a consistent order to prevent deadlocks (smaller ID first)
      const firstId = senderUserId < recipientUserId ? senderUserId : recipientUserId;
      const secondId = senderUserId < recipientUserId ? recipientUserId : senderUserId;

      const firstWallet = await trx('wallets').where({ user_id: firstId }).forUpdate().first();
      const secondWallet = await trx('wallets').where({ user_id: secondId }).forUpdate().first();

      if (!firstWallet || !secondWallet) throw new Error('Wallets not found for transfer');

      const senderWallet = firstId === senderUserId ? firstWallet : secondWallet;
      const recipientWallet = firstId === recipientUserId ? firstWallet : secondWallet;

      const senderBalance = parseFloat(senderWallet.balance);
      if (senderBalance < amount) throw new Error('Insufficient funds');

      // Update both balances atomically
      await trx('wallets')
        .where({ id: senderWallet.id })
        .update({ balance: senderBalance - amount });

      await trx('wallets')
        .where({ id: recipientWallet.id })
        .update({ balance: parseFloat(recipientWallet.balance) + amount });

      const reference = this.generateReference();

      // Record outgoing leg on sender's wallet
      await trx('transactions').insert({
        wallet_id: senderWallet.id,
        type: 'TRANSFER',
        amount: -amount,
        reference: `${reference}-OUT`,
        status: 'SUCCESS',
        metadata: JSON.stringify({ recipientUserId }),
      });

      // Record incoming leg on recipient's wallet
      await trx('transactions').insert({
        wallet_id: recipientWallet.id,
        type: 'TRANSFER',
        amount: amount,
        reference: `${reference}-IN`,
        status: 'SUCCESS',
        metadata: JSON.stringify({ senderUserId }),
      });

      return { reference, amount, balance: senderBalance - amount };
    });
  }

  /**
   * Withdraw funds from a user's wallet
   */
  static async withdrawFunds(userId: number, amount: number) {
    if (amount <= 0) throw new Error('Amount must be greater than 0');

    return await db.transaction(async (trx) => {
      const wallet = await trx('wallets').where({ user_id: userId }).forUpdate().first();
      if (!wallet) throw new Error('Wallet not found');

      const balance = parseFloat(wallet.balance);
      if (balance < amount) throw new Error('Insufficient funds');

      const newBalance = balance - amount;

      await trx('wallets').where({ id: wallet.id }).update({ balance: newBalance });

      const reference = this.generateReference();
      await trx('transactions').insert({
        wallet_id: wallet.id,
        type: 'WITHDRAW',
        amount,
        reference,
        status: 'SUCCESS',
      });

      return { reference, amount, newBalance };
    });
  }
}
