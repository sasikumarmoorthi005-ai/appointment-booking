function NavBar({ page: currentPage, setPage }) {
  const pages = ['Dashboard', 'Customers', 'Staff', 'Appointments'];

  return (
    <aside className="sidebar col-md-2 min-vh-100 p-3">
      <div className="d-flex align-items-center gap-2 mb-4">
        <div>
          <div className="fw-bold text-white lh-sm">Appointment</div>
          <small className="text-white-50">Booking</small>
        </div>
      </div>

      <nav className="nav nav-pills flex-column gap-2" aria-label="Main navigation">
        {pages.map((page) => (
          <button
            key={page}
            className={`nav-link text-start ${page === currentPage ? 'active' : 'text-white'}`}
            onClick={() => setPage(page)}
          >
            {page}
          </button>
        ))}
      </nav>
    </aside>
  );
}

export default NavBar;
