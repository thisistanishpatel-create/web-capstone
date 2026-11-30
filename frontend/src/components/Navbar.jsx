import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="brand">✈ TravelMate</Link>
        <nav className="nav-links">
          <NavLink to="/">Explore</NavLink>
          {user?.role === 'traveller' && <NavLink to="/my-bookings">My Bookings</NavLink>}
          {user?.role === 'agency' && <>
            <NavLink to="/agency">Dashboard</NavLink>
            <NavLink to="/agency/packages">My Packages</NavLink>
          </>}
          {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
          {user ? (
            <>
              <span className="muted small">{user.name} ({user.role})</span>
              <button className="btn btn-sm btn-outline" onClick={() => { logout(); nav('/'); }}>Logout</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <Link to="/register" className="btn btn-sm">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
