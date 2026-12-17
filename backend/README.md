# Appointment Booking Backend

This backend uses Express, GraphQL, Sequelize, and MySQL. The React app sends
GraphQL requests to `http://localhost:4000/graphql`.

## What the files do

- `backend\src\index.js` starts Express, connects to MySQL, and serves GraphQL.
- `backend\src\database.js` reads the database settings and creates the Sequelize connection.
- `backend\src\models.js` defines the Customer, Staff, and Appointment tables and their relationships.
- `backend\src\index.js` defines the GraphQL types and resolvers and starts the server.
- `backend\.env.example` shows the settings to copy into your private `.env` file.
- `frontend\booking\src\graphql.js` contains the queries and mutations used by the pages.
- `frontend\booking\src\main.jsx` starts the React app.
- The Customers, Staff, and Appointments pages call those operations and show the results.

## Set up MySQL

1. Install and start MySQL.
2. Open MySQL Workbench or a MySQL terminal.
3. Run this command to make the database:

```sql
CREATE DATABASE appointment_booking;
```

## Install and start the backend

Run each command from the project folder:

```powershell
cd "F:\appointment booking\backend"
```

Install the backend packages:

```powershell
npm install
```

Create your local settings file:

```powershell
Copy-Item .env.example .env
```

Open `backend\.env` and set `DB_PASSWORD` to your MySQL password. If your
MySQL account has no password, leave that value empty. Keep the other values
as they are if you used the database name above.

Start the backend (leave this terminal running):

```powershell
npm run dev
```

The first successful start creates the tables. Keep this terminal open while
using the React app. Open `http://localhost:4000/graphql` to try GraphQL.

## GraphQL examples

List customers:

```graphql
query {
  customers {
    id
    name
    email
    phone
    address
  }
}
```

Add a customer:

```graphql
mutation {
  addCustomer(name: "Asha", email: "asha@example.com", phone: "555-0101", address: "Main Street") {
    id
    name
  }
}
```

Search and filter appointments:

```graphql
query {
  appointments(search: "Asha", status: Pending, date: "2026-12-15") {
    id
    title
    date
    time
    status
    customer { name }
    staff { name }
  }
}
```

The schema also provides `updateCustomer`, `deleteCustomer`, `addStaff`,
`updateStaff`, `deleteStaff`, `addAppointment`, `updateAppointment`,
`cancelAppointment`, and `deleteAppointment`. To delete a customer or staff
member, delete or reassign their appointments first.

## Test each GraphQL operation

Open `http://localhost:4000/graphql`. Run these examples in order. Copy the
customer and staff IDs from the results and use them when creating an
appointment.

View or add a customer:

```graphql
query {
  customers { id name email phone address }
}
```

```graphql
mutation {
  addCustomer(name: "Asha", email: "asha@example.com", phone: "555-0101", address: "Main Street") {
    id name email phone address
  }
}
```

Edit or delete a customer (replace `"1"` with the ID you got above):

```graphql
mutation {
  updateCustomer(id: "1", name: "Asha Patel", email: "asha@example.com", phone: "555-0101", address: "Main Street") {
    id name
  }
}
```

```graphql
mutation {
  deleteCustomer(id: "1")
}
```

View or add a staff member:

```graphql
query {
  staffMembers { id name email phone role }
}
```

```graphql
mutation {
  addStaff(name: "Priya", email: "priya@example.com", phone: "555-0102", role: "Stylist") {
    id name email phone role
  }
}
```

Edit or delete a staff member by its ID:

```graphql
mutation {
  updateStaff(id: "1", name: "Priya Kumar", email: "priya@example.com", phone: "555-0102", role: "Senior Stylist") {
    id name role
  }
}
```

```graphql
mutation {
  deleteStaff(id: "1")
}
```

Add, edit, cancel, or delete an appointment. Use existing customer and staff
IDs. Status can be `Pending`, `Confirmed`, `Completed`, or `Cancelled`.

```graphql
mutation {
  addAppointment(title: "Haircut", date: "2026-12-15", time: "09:30:00", customerId: 1, staffId: 1, status: Pending) {
    id title date time status customer { name } staff { name }
  }
}
```

```graphql
mutation {
  updateAppointment(id: "1", title: "Haircut and styling", date: "2026-12-15", time: "10:00:00", customerId: 1, staffId: 1, status: Confirmed) {
    id title status
  }
}
```

```graphql
mutation {
  cancelAppointment(id: "1") { id status }
}
```

```graphql
mutation {
  deleteAppointment(id: "1")
}
```

Use the earlier `appointments` query to view appointments. Its optional
`search`, `status`, and `date` arguments can be used separately or together.

## Connect and run the React app

In another terminal:

```powershell
cd "F:\appointment booking\frontend\booking"
```

Install the frontend packages:

```powershell
npm install
```

Start the React app:

```powershell
npm run dev
```

The pages in the React app load and save customer, staff, and appointment data
through the GraphQL operations in `src\graphql.js`.
