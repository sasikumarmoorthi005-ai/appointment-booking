import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { ADD_CUSTOMER, DELETE_CUSTOMER, GET_CUSTOMERS, UPDATE_CUSTOMER } from '../graphql';

function Customers() {
  const { data, loading, error } = useQuery(GET_CUSTOMERS);
  const [addCustomer] = useMutation(ADD_CUSTOMER, { refetchQueries: [GET_CUSTOMERS] });
  const [updateCustomer] = useMutation(UPDATE_CUSTOMER, { refetchQueries: [GET_CUSTOMERS] });
  const [deleteCustomer] = useMutation(DELETE_CUSTOMER, { refetchQueries: [GET_CUSTOMERS] });
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [search, setSearch] = useState('');
  const [editId, setEditId] = useState('');
  const [actionError, setActionError] = useState('');

  function clearForm() {
    setName('');
    setEmail('');
    setPhone('');
    setAddress('');
    setEditId('');
  }

  async function save(event) {
    event.preventDefault();
    setActionError('');
    const customer = { name, email, phone, address: address || null };
    try {
      if (editId) await updateCustomer({ variables: { id: editId, ...customer } });
      else await addCustomer({ variables: customer });
      clearForm();
    } catch (saveError) {
      setActionError(saveError.message);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this customer?')) return;
    try {
      await deleteCustomer({ variables: { id } });
      if (editId === id) clearForm();
    } catch (deleteError) {
      setActionError(deleteError.message);
    }
  }

  function edit(customer) {
    setName(customer.name);
    setEmail(customer.email);
    setPhone(customer.phone);
    setAddress(customer.address || '');
    setEditId(customer.id);
  }

  if (loading) return <p>Loading customers...</p>;
  const customers = data?.customers || [];
  const shown = customers.filter((customer) =>
    customer.name.toLowerCase().includes(search.toLowerCase()) ||
    customer.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {(error || actionError) && <div className="alert alert-danger">{actionError || error.message}</div>}
      <input className="form-control mb-3" placeholder="Search name or email" value={search} onChange={(event) => setSearch(event.target.value)} />
      <table className="table table-bordered">
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Address</th><th>Actions</th></tr></thead>
        <tbody>
          {shown.map((customer) => (
            <tr key={customer.id}>
              <td>{customer.name}</td><td>{customer.email}</td><td>{customer.phone}</td><td>{customer.address}</td>
              <td>
                <button className="btn btn-sm btn-warning me-2" onClick={() => edit(customer)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => remove(customer.id)}>Delete</button>
              </td>
            </tr>
          ))}
          {shown.length === 0 && <tr><td colSpan="5" className="text-center">No customers found</td></tr>}
        </tbody>
      </table>
      <form className="card p-3" onSubmit={save}>
        <h5>{editId ? 'Edit Customer' : 'Add Customer'}</h5>
        <input className="form-control mb-2" placeholder="Name" value={name} onChange={(event) => setName(event.target.value)} required />
        <input className="form-control mb-2" type="email" placeholder="Email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <input className="form-control mb-2" placeholder="Phone" value={phone} onChange={(event) => setPhone(event.target.value)} required />
        <input className="form-control mb-2" placeholder="Address" value={address} onChange={(event) => setAddress(event.target.value)} />
        <div>
          <button className="btn btn-primary me-2" type="submit">{editId ? 'Update' : 'Save'}</button>
          <button className="btn btn-secondary" type="button" onClick={clearForm}>Clear</button>
        </div>
      </form>
    </div>
  );
}

export default Customers;
