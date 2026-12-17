import { useQuery } from '@apollo/client/react';
import { GET_DASHBOARD } from '../graphql';

function Dashboard() {
  const { data, loading, error } = useQuery(GET_DASHBOARD);
  if (loading) return <p>Loading dashboard...</p>;
  if (error) return <div className="alert alert-danger">{error.message}</div>;

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = data.appointments.filter((item) =>
    item.date >= today && item.status !== 'Cancelled' && item.status !== 'Completed'
  ).slice(0, 5);

  return (
    <div>
      <div className="d-flex gap-3 flex-wrap mb-4">
        <div className="card p-3 flex-fill"><h6>Customers</h6><h3>{data.customers.length}</h3></div>
        <div className="card p-3 flex-fill"><h6>Staff</h6><h3>{data.staffMembers.length}</h3></div>
        <div className="card p-3 flex-fill"><h6>Pending</h6><h3>{data.appointments.filter((item) => item.status === 'Pending').length}</h3></div>
        <div className="card p-3 flex-fill"><h6>Confirmed</h6><h3>{data.appointments.filter((item) => item.status === 'Confirmed').length}</h3></div>
        <div className="card p-3 flex-fill"><h6>Completed</h6><h3>{data.appointments.filter((item) => item.status === 'Completed').length}</h3></div>
      </div>
      <div className="card p-3">
        <h5>Upcoming Appointments</h5>
        <table className="table table-bordered mt-3">
          <thead><tr><th>Title</th><th>Customer</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>
            {upcoming.map((item) => (
              <tr key={item.id}>
                <td>{item.title}</td><td>{item.customer.name}</td><td>{item.date}</td><td>{item.status}</td>
              </tr>
            ))}
            {upcoming.length === 0 && <tr><td colSpan="4" className="text-center">No upcoming appointments</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;
