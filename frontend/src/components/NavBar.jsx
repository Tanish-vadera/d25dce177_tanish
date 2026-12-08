import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-pill active' : 'nav-pill');

  return (
    <div className="navbar-wrapper">
      <nav className="navbar">
        <Link to={token ? '/my-appointments' : '/'} className="navbar-brand">
          <span className="brand-orb">+</span>
          <span>MediSlot</span>
        </Link>

        <div className="navbar-links">
          {!token && (
            <Link to="/" className={isActive('/')}>
              Sign In
            </Link>
          )}
          {token && role === 'patient' && (
            <>
              <Link to="/book" className={isActive('/book')}>
                Book Slot
              </Link>
              <Link to="/my-appointments" className={isActive('/my-appointments')}>
                My Appointments
              </Link>
            </>
          )}
          {token && role === 'doctor' && (
            <Link to="/doctor" className={isActive('/doctor')}>
              Doctor Panel
            </Link>
          )}
          {token && (
            <>
              <span className="user-chip">
                <span className="role-dot" />
                {user?.name} · {role}
              </span>
              <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </nav>
    </div>
  );
}