import { Sequelize } from 'sequelize';

if (!process.env.DB_NAME || !process.env.DB_USER) {
  throw new Error('Set DB_NAME and DB_USER in your .env file.');
}

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    dialect: 'mysql',
    logging: false,
  },
);

export default sequelize;
