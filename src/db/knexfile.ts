import { Knex } from 'knex';
import config from '../config';

const knexConfig: { [key: string]: Knex.Config } = {
  development: {
    client: 'mysql2',
    connection: config.db.url 
      ? { uri: config.db.url, ssl: config.db.ssl ? { rejectUnauthorized: false } : false }
      : {
          host: config.db.host,
          port: config.db.port,
          user: config.db.user,
          password: config.db.password,
          database: config.db.database,
          ssl: config.db.ssl ? { rejectUnauthorized: false } : false,
        },
    pool: {
      min: 2,
      max: 10,
    },
    migrations: {
      tableName: 'knex_migrations',
      directory: './migrations',
    },
    seeds: {
      directory: './seeds',
    },
  },

  test: {
    client: 'mysql2',
    connection: config.db.url 
      ? { uri: `${config.db.url}_test`, ssl: config.db.ssl ? { rejectUnauthorized: false } : false }
      : {
          host: config.db.host,
          port: config.db.port,
          user: config.db.user,
          password: config.db.password,
          database: `${config.db.database}_test`,
          ssl: config.db.ssl ? { rejectUnauthorized: false } : false,
        },
    pool: {
      min: 1,
      max: 5,
    },
    migrations: {
      tableName: 'knex_migrations',
      directory: './migrations',
    },
  },
  production: {
    client: 'mysql2',
    connection: config.db.url 
      ? { uri: config.db.url, ssl: config.db.ssl ? { rejectUnauthorized: false } : false }
      : {
          host: config.db.host,
          port: config.db.port,
          user: config.db.user,
          password: config.db.password,
          database: config.db.database,
          ssl: config.db.ssl ? { rejectUnauthorized: false } : false,
        },
    pool: {
      min: 2,
      max: 10,
    },
    migrations: {
      tableName: 'knex_migrations',
      directory: './migrations',
    },
  },
};

export default knexConfig;
