import { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('email').notNullable().unique();
    table.string('password_hash').notNullable();
    table.string('first_name').notNullable();
    table.string('last_name').notNullable();
    table.timestamps(true, true);
  });

  await knex.schema.createTable('wallets', (table) => {
    table.increments('id').primary();
    table
      .integer('user_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE');
    table.decimal('balance', 14, 2).notNullable().defaultTo(0.0);
    table.string('currency', 3).notNullable().defaultTo('NGN');
    table.timestamps(true, true);

    // Index for frequent lookups by user_id in wallet queries
    table.index(['user_id']);
  });

  await knex.schema.createTable('transactions', (table) => {
    table.increments('id').primary();
    table
      .integer('wallet_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('wallets')
      .onDelete('CASCADE');
    table.enum('type', ['FUND', 'TRANSFER', 'WITHDRAW']).notNullable();
    table.decimal('amount', 14, 2).notNullable();
    table.string('reference').notNullable().unique();
    table.enum('status', ['PENDING', 'SUCCESS', 'FAILED']).notNullable().defaultTo('PENDING');
    table.json('metadata').nullable();
    table.timestamps(true, true);

    // Index for frequent lookups by wallet_id in transaction history queries
    table.index(['wallet_id']);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('transactions');
  await knex.schema.dropTableIfExists('wallets');
  await knex.schema.dropTableIfExists('users');
}
