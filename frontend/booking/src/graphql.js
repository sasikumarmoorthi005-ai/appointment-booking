import { gql } from '@apollo/client';

export const GET_CUSTOMERS = gql`
  query Customers { customers { id name email phone address } }
`;

export const ADD_CUSTOMER = gql`
  mutation AddCustomer($name: String!, $email: String!, $phone: String!, $address: String) {
    addCustomer(name: $name, email: $email, phone: $phone, address: $address) { id }
  }
`;

export const UPDATE_CUSTOMER = gql`
  mutation UpdateCustomer($id: ID!, $name: String!, $email: String!, $phone: String!, $address: String) {
    updateCustomer(id: $id, name: $name, email: $email, phone: $phone, address: $address) { id }
  }
`;

export const DELETE_CUSTOMER = gql`
  mutation DeleteCustomer($id: ID!) { deleteCustomer(id: $id) }
`;

export const GET_STAFF = gql`
  query Staff { staffMembers { id name email phone role } }
`;

export const ADD_STAFF = gql`
  mutation AddStaff($name: String!, $email: String!, $phone: String!, $role: String!) {
    addStaff(name: $name, email: $email, phone: $phone, role: $role) { id }
  }
`;

export const UPDATE_STAFF = gql`
  mutation UpdateStaff($id: ID!, $name: String!, $email: String!, $phone: String!, $role: String!) {
    updateStaff(id: $id, name: $name, email: $email, phone: $phone, role: $role) { id }
  }
`;

export const DELETE_STAFF = gql`
  mutation DeleteStaff($id: ID!) { deleteStaff(id: $id) }
`;

export const GET_APPOINTMENTS = gql`
  query Appointments($search: String, $status: String, $date: String) {
    appointments(search: $search, status: $status, date: $date) {
      id title description date time status customerId staffId
      customer { id name } staff { id name }
    }
  }
`;

export const ADD_APPOINTMENT = gql`
  mutation AddAppointment($title: String!, $description: String, $date: String!, $time: String!,
    $status: String, $customerId: ID!, $staffId: ID!) {
    addAppointment(title: $title, description: $description, date: $date, time: $time,
      status: $status, customerId: $customerId, staffId: $staffId) { id }
  }
`;

export const UPDATE_APPOINTMENT = gql`
  mutation UpdateAppointment($id: ID!, $title: String!, $description: String, $date: String!,
    $time: String!, $status: String!, $customerId: ID!, $staffId: ID!) {
    updateAppointment(id: $id, title: $title, description: $description, date: $date,
      time: $time, status: $status, customerId: $customerId, staffId: $staffId) { id }
  }
`;

export const CANCEL_APPOINTMENT = gql`
  mutation CancelAppointment($id: ID!) { cancelAppointment(id: $id) { id status } }
`;

export const DELETE_APPOINTMENT = gql`
  mutation DeleteAppointment($id: ID!) { deleteAppointment(id: $id) }
`;

export const GET_DASHBOARD = gql`
  query Dashboard {
    customers { id }
    staffMembers { id }
    appointments { id title date time status customer { id name } }
  }
`;
