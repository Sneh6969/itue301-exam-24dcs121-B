import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { user, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'doctor' ? '/doctor' : '/book') : '/'} className="brand-link">
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="14" cy="14" r="12.5" stroke="#1E4D3B" strokeWidth="2.2" />
            <path
              d="M14 8V20M8 14H20"
              stroke="#1E4D3B"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
          <span>MediSlot</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <Link to="/" className={isActive('/')}>
            Home
          </Link>
          {token && (
            <>
              <Link to="/book" className={isActive('/book')}>
                Book Appointment
              </Link>
              <Link to="/my-appointments" className={isActive('/my-appointments')}>
                My Appointments
              </Link>
              {role === 'doctor' && (
                <Link to="/doctor" className={isActive('/doctor')}>
                  Doctor Panel
                </Link>
              )}
            </>
          )}
        </nav>

        <div className="nav-actions">
          {token ? (
            <>
              <span className="user-chip">
                <span>{user?.name || 'User'}</span>
                <span className="role-badge">{role}</span>
              </span>
              <button type="button" className="btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <Link to="/" className="btn-primary">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default NavBar;
