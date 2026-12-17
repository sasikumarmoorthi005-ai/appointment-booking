import { useState } from 'react';
import NavBar from './components/NavBar';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Staff from './pages/Staff';
import Appointments from './pages/Appointments';

function App() {
  const [page, setPage] = useState('Dashboard');

  let content = <Dashboard />;
  if (page === 'Customers') content = <Customers />;
  if (page === 'Staff') content = <Staff />;
  if (page === 'Appointments') content = <Appointments />;

  return (
    <div className="container-fluid">
      <div className="row">
        <NavBar page={page} setPage={setPage} />
        <div className="col-md-10 p-4">
          <h4 className="mb-4">{page}</h4>
          {content}
        </div>
      </div>
    </div>
  );
}

export default App;
