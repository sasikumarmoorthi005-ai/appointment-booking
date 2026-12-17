import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { ADD_STAFF, DELETE_STAFF, GET_STAFF, UPDATE_STAFF } from '../graphql';

function Staff() {
  const { data, loading, error } = useQuery(GET_STAFF);
  const [addStaff] = useMutation(ADD_STAFF, { refetchQueries: [GET_STAFF] });
  const [updateStaff] = useMutation(UPDATE_STAFF, { refetchQueries: [GET_STAFF] });
  const [deleteStaff] = useMutation(DELETE_STAFF, { refetchQueries: [GET_STAFF] });
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const [editId, setEditId] = useState('');
  const [actionError, setActionError] = useState('');

  function clearForm() {
    setName('');
    setEmail('');
    setPhone('');
    setRole('');
    setEditId('');
  }

  async function save(event) {
    event.preventDefault();
    setActionError('');
    const member = { name, email, phone, role };
    try {
      if (editId) await updateStaff({ variables: { id: editId, ...member } });
      else await addStaff({ variables: member });
      clearForm();
    } catch (saveError) {
      setActionError(saveError.message);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this staff member?')) return;
    try {
      await deleteStaff({ variables: { id } });
      if (editId === id) clearForm();
    } catch (deleteError) {
      setActionError(deleteError.message);
    }
  }

  function edit(member) {
    setName(member.name);
    setEmail(member.email);
    setPhone(member.phone);
    setRole(member.role);
    setEditId(member.id);
  }

  if (loading) return <p>Loading staff...</p>;
  const staff = data?.staffMembers || [];
  const shown = staff.filter((member) =>
    member.name.toLowerCase().includes(search.toLowerCase()) ||
    member.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {(error || actionError) && <div className="alert alert-danger">{actionError || error.message}</div>}
      <input className="form-control mb-3" placeholder="Search name or email" value={search} onChange={(event) => setSearch(event.target.value)} />
      <table className="table table-bordered">
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Actions</th></tr></thead>
        <tbody>
          {shown.map((member) => (
            <tr key={member.id}>
              <td>{member.name}</td><td>{member.email}</td><td>{member.phone}</td><td>{member.role}</td>
              <td>
                <button className="btn btn-sm btn-warning me-2" onClick={() => edit(member)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => remove(member.id)}>Delete</button>
              </td>
            </tr>
          ))}
          {shown.length === 0 && <tr><td colSpan="5" className="text-center">No staff found</td></tr>}
        </tbody>
      </table>
      <form className="card p-3" onSubmit={save}>
        <h5>{editId ? 'Edit Staff Member' : 'Add Staff Member'}</h5>
        <input className="form-control mb-2" placeholder="Name" value={name} onChange={(event) => setName(event.target.value)} required />
        <input className="form-control mb-2" type="email" placeholder="Email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <input className="form-control mb-2" placeholder="Phone" value={phone} onChange={(event) => setPhone(event.target.value)} required />
        <input className="form-control mb-2" placeholder="Role" value={role} onChange={(event) => setRole(event.target.value)} required />
        <div>
          <button className="btn btn-primary me-2" type="submit">{editId ? 'Update' : 'Save'}</button>
          <button className="btn btn-secondary" type="button" onClick={clearForm}>Clear</button>
        </div>
      </form>
    </div>
  );
}

export default Staff;
