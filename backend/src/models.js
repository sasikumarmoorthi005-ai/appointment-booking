import { DataTypes } from 'sequelize';
import sequelize from './database.js';

export const Customer = sequelize.define(
  'Customer',
  {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    address: DataTypes.STRING,
  },
  {
    tableName: 'Customers',
    timestamps: false,
  },
);

export const Staff = sequelize.define(
  'Staff',
  {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    tableName: 'Staff',
    timestamps: false,
  },
);

export const Appointment = sequelize.define(
  'Appointment',
  {
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: DataTypes.TEXT,
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    time: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'Pending',
    },
    customerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    staffId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: 'Appointments',
    timestamps: false,
  },
);

Customer.hasMany(Appointment, { foreignKey: 'customerId', onDelete: 'RESTRICT' });
Staff.hasMany(Appointment, { foreignKey: 'staffId', onDelete: 'RESTRICT' });
Appointment.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });
Appointment.belongsTo(Staff, { foreignKey: 'staffId', as: 'staff' });
