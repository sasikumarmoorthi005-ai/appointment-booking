import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import {
  ADD_APPOINTMENT, CANCEL_APPOINTMENT, DELETE_APPOINTMENT, GET_APPOINTMENTS,
  GET_CUSTOMERS, GET_STAFF, UPDATE_APPOINTMENT,
} from '../graphql';

function Appointments() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [staffId, setStaffId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [status, setStatus] = useState('Pending');
  const [editId, setEditId] = useState('');
  const [actionError, setActionError] = useState('');

  const { data, loading, error } = useQuery(GET_APPOINTMENTS, {
    variables: { search: search || null, status: statusFilter || null, date: dateFilter || null },
  });
  const { data: customerData, loading: customerLoading, error: customerError } = useQuery(GET_CUSTOMERS);
  const { data: staffData, loading: staffLoading, error: staffError } = useQuery(GET_STAFF);
  const [addAppointment] = useMutation(ADD_APPOINTMENT, { refetchQueries: [GET_APPOINTMENTS] });
  const [updateAppointment] = useMutation(UPDATE_APPOINTMENT, { refetchQueries: [GET_APPOINTMENTS] });
  const [cancelAppointment] = useMutation(CANCEL_APPOINTMENT, { refetchQueries: [GET_APPOINTMENTS] });
  const [deleteAppointment] = useMutation(DELETE_APPOINTMENT, { refetchQueries: [GET_APPOINTMENTS] });

  function clearForm() {
    setCustomerId(''); setStaffId(''); setTitle(''); setDescription('');
    setDate(''); setTime(''); setStatus('Pending'); setEditId('');
  }

  async function save(event) {
    event.preventDefault();
    setActionError('');
    const appointment = { title, description: description || null, date, time, customerId, staffId, status };
    try {
      if (editId) await updateAppointment({ variables: { id: editId, ...appointment } });
      else await addAppointment({ variables: appointment });
      clearForm();
    } catch (saveError) { setActionError(saveError.message); }
  }

  function edit(item) {
    setCustomerId(item.customerId); setStaffId(item.staffId); setTitle(item.title);
    setDescription(item.description || ''); setDate(item.date); setTime(item.time.slice(0, 5));
    setStatus(item.status); setEditId(item.id);
  }

  async function cancel(id) {
    try { await cancelAppointment({ variables: { id } }); }
    catch (cancelError) { setActionError(cancelError.message); }
  }

  async function remove(id) {
    if (!window.confirm('Delete this appointment?')) return;
    try {
      await deleteAppointment({ variables: { id } });
      if (editId === id) clearForm();
    } catch (deleteError) { setActionError(deleteError.message); }
  }

  if (loading || customerLoading || staffLoading) return <p>Loading appointments...</p>;
  const appointments = data?.appointments || [];
  const customers = customerData?.customers || [];
  const staffMembers = staffData?.staffMembers || [];
  const errorMessage = actionError || error?.message || customerError?.message || staffError?.message;

  return (
    <div>
      {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}
      <div className="row mb-3">
        <div className="col-md-4"><input className="form-control" placeholder="Search title or customer" value={search} onChange={(event) => setSearch(event.target.value)} /></div>
        <div className="col-md-3">
          <select className="form-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">All Status</option><option>Pending</option><option>Confirmed</option><option>Completed</option><option>Cancelled</option>
          </select>
        </div>
        <div className="col-md-3"><input type="date" className="form-control" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} /></div>
        <div className="col-md-2"><button className="btn btn-secondary w-100" onClick={() => { setSearch(''); setStatusFilter(''); setDateFilter(''); }}>Clear</button></div>
      </div>
      <table className="table table-bordered">
        <thead><tr><th>Title</th><th>Customer</th><th>Staff</th><th>Date</th><th>Time</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {appointments.map((item) => (
            <tr key={item.id}>
              <td>{item.title}</td><td>{item.customer.name}</td><td>{item.staff.name}</td>
              <td>{item.date}</td><td>{item.time.slice(0, 5)}</td><td>{item.status}</td>
              <td>
                <button className="btn btn-sm btn-warning me-1" onClick={() => edit(item)}>Edit</button>
                {item.status !== 'Cancelled' && item.status !== 'Completed' &&
                  <button className="btn btn-sm btn-secondary me-1" onClick={() => cancel(item.id)}>Cancel</button>}
                <button className="btn btn-sm btn-danger" onClick={() => remove(item.id)}>Delete</button>
              </td>
            </tr>
          ))}
          {appointments.length === 0 && <tr><td colSpan="7" className="text-center">No appointments found</td></tr>}
        </tbody>
      </table>
      <form className="card p-3" onSubmit={save}>
        <h5>{editId ? 'Edit Appointment' : 'New Appointment'}</h5>
        <div className="row">
          <div className="col-md-6 mb-2">
            <select className="form-select" value={customerId} onChange={(event) => setCustomerId(event.target.value)} required>
              <option value="">Select Customer</option>
              {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}
            </select>
          </div>
          <div className="col-md-6 mb-2">
            <select className="form-select" value={staffId} onChange={(event) => setStaffId(event.target.value)} required>
              <option value="">Select Staff</option>
              {staffMembers.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
            </select>
          </div>
        </div>
        <input className="form-control mb-2" placeholder="Title" value={title} onChange={(event) => setTitle(event.target.value)} required />
        <textarea className="form-control mb-2" placeholder="Description" value={description} onChange={(event) => setDescription(event.target.value)} />
        <div className="row">
          <div className="col-md-4 mb-2"><input type="date" className="form-control" value={date} onChange={(event) => setDate(event.target.value)} required /></div>
          <div className="col-md-4 mb-2"><input type="time" className="form-control" value={time} onChange={(event) => setTime(event.target.value)} required /></div>
          <div className="col-md-4 mb-2">
            <select className="form-select" value={status} onChange={(event) => setStatus(event.target.value)}>
              <option>Pending</option><option>Confirmed</option><option>Completed</option><option>Cancelled</option>
            </select>
          </div>
        </div>
        <div>
          <button className="btn btn-primary me-2" type="submit">{editId ? 'Update' : 'Save'}</button>
          <button className="btn btn-secondary" type="button" onClick={clearForm}>Clear</button>
        </div>
      </form>
    </div>
  );
}

export default Appointments;
