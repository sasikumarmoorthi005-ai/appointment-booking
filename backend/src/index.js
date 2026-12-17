import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express4';
import { Op } from 'sequelize';
import sequelize from './database.js';
import { Appointment, Customer, Staff } from './models.js';

const app = express();
app.use(cors());
app.use(express.json());

const typeDefs = `#graphql
  type Customer {
    id: ID!
    name: String!
    email: String!
    phone: String!
    address: String
  }

  type Staff {
    id: ID!
    name: String!
    email: String!
    phone: String!
    role: String!
  }

  type Appointment {
    id: ID!
    title: String!
    description: String
    date: String!
    time: String!
    status: String!
    customerId: ID!
    staffId: ID!
    customer: Customer!
    staff: Staff!
  }

  type Query {
    customers: [Customer!]!
    staffMembers: [Staff!]!
    appointments(search: String, status: String, date: String): [Appointment!]!
  }

  type Mutation {
    addCustomer(name: String!, email: String!, phone: String!, address: String): Customer!
    updateCustomer(id: ID!, name: String!, email: String!, phone: String!, address: String): Customer!
    deleteCustomer(id: ID!): Boolean!

    addStaff(name: String!, email: String!, phone: String!, role: String!): Staff!
    updateStaff(id: ID!, name: String!, email: String!, phone: String!, role: String!): Staff!
    deleteStaff(id: ID!): Boolean!

    addAppointment(title: String!, description: String, date: String!, time: String!,
      status: String, customerId: ID!, staffId: ID!): Appointment!
    updateAppointment(
      id: ID!, title: String!, description: String, date: String!, time: String!,
      status: String!, customerId: ID!, staffId: ID!
    ): Appointment!
    cancelAppointment(id: ID!): Appointment!
    deleteAppointment(id: ID!): Boolean!
  }
`;

const resolvers = {
  Query: {
    customers: () => Customer.findAll({ order: [['name', 'ASC']] }),
    staffMembers: () => Staff.findAll({ order: [['name', 'ASC']] }),
    appointments: (_, args) => {
      const where = {};
      if (args.status) where.status = args.status;
      if (args.date) where.date = args.date;
      if (args.search) {
        where[Op.or] = [
          { title: { [Op.like]: `%${args.search}%` } },
          { '$customer.name$': { [Op.like]: `%${args.search}%` } },
        ];
      }
      return Appointment.findAll({
        where,
        include: [
          { model: Customer, as: 'customer', required: false },
          { model: Staff, as: 'staff', required: false },
        ],
        order: [['date', 'ASC'], ['time', 'ASC']],
      });
    },
  },
  Appointment: {
    date: (appointment) => String(appointment.date).slice(0, 10),
    time: (appointment) => String(appointment.time).slice(0, 8),
    customer: (appointment) => appointment.customer || Customer.findByPk(appointment.customerId),
    staff: (appointment) => appointment.staff || Staff.findByPk(appointment.staffId),
  },
  Mutation: {
    addCustomer: (_, args) => Customer.create({
      name: args.name,
      email: args.email,
      phone: args.phone,
      address: args.address || null,
    }),
    updateCustomer: async (_, args) => {
      const customer = await Customer.findByPk(args.id);
      if (!customer) throw new Error('Customer not found.');
      await customer.update({
        name: args.name,
        email: args.email,
        phone: args.phone,
        address: args.address || null,
      });
      return customer;
    },
    deleteCustomer: async (_, args) => {
      const deleted = await Customer.destroy({ where: { id: args.id } });
      return deleted > 0;
    },
    addStaff: (_, args) => Staff.create({
      name: args.name,
      email: args.email,
      phone: args.phone,
      role: args.role,
    }),
    updateStaff: async (_, args) => {
      const staff = await Staff.findByPk(args.id);
      if (!staff) throw new Error('Staff not found.');
      await staff.update({
        name: args.name,
        email: args.email,
        phone: args.phone,
        role: args.role,
      });
      return staff;
    },
    deleteStaff: async (_, args) => {
      const deleted = await Staff.destroy({ where: { id: args.id } });
      return deleted > 0;
    },
    addAppointment: (_, args) => Appointment.create({
      title: args.title,
      description: args.description || null,
      date: args.date,
      time: args.time,
      status: args.status || 'Pending',
      customerId: args.customerId,
      staffId: args.staffId,
    }),
    updateAppointment: async (_, args) => {
      const appointment = await Appointment.findByPk(args.id);
      if (!appointment) throw new Error('Appointment not found.');
      await appointment.update({
        title: args.title,
        description: args.description || null,
        date: args.date,
        time: args.time,
        status: args.status,
        customerId: args.customerId,
        staffId: args.staffId,
      });
      return appointment;
    },
    cancelAppointment: async (_, args) => {
      const appointment = await Appointment.findByPk(args.id);
      if (!appointment) throw new Error('Appointment not found.');
      await appointment.update({ status: 'Cancelled' });
      return appointment;
    },
    deleteAppointment: async (_, args) => {
      const deleted = await Appointment.destroy({ where: { id: args.id } });
      return deleted > 0;
    },
  },
};

async function startServer() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    const server = new ApolloServer({ typeDefs, resolvers });
    await server.start();
    app.use('/graphql', expressMiddleware(server));

    const port = Number(process.env.PORT) || 4000;
    app.listen(port, () => console.log(`GraphQL server at http://localhost:${port}/graphql`));
  } catch (error) {
    console.error('Could not start the server:', error.message);
    process.exitCode = 1;
  }
}

startServer();
