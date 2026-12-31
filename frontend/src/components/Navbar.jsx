import { useNavigate, Link, useLocation } from 'react-router-dom';

const Navbar = ({ role }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.clear();
    navigate('/', { replace: true });
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <header className="home-header">
      <div className="nav-container">
        <Link to="/" style={{ textDecoration: 'none' }}>
          <h1 className="logo">Stray Rescue<span>.</span></h1>
        </Link>

        <nav className="nav-links">
          {role === 'admin' ? (
            <>
              <Link to="/admin/dashboard" className={`nav-link ${isActive('/admin/dashboard')}`}>Add Pet</Link>
              <Link to="/admin/users" className={`nav-link ${isActive('/admin/users')}`}>Users</Link>
              <Link to="/admin/pets" className={`nav-link ${isActive('/admin/pets')}`}>Manage Pets</Link>
              <Link to="/admin/requests" className={`nav-link ${isActive('/admin/requests')}`}>Applications</Link>
              <Link to="/admin/contact" className={`nav-link ${isActive('/admin/contact')}`}>Contact</Link>
            </>
          ) : (
            <>
              <Link to="/adopter/dashboard" className={`nav-link ${isActive('/adopter/dashboard')}`}>Browse Pets</Link>
              <Link to="/adopter/requests" className={`nav-link ${isActive('/adopter/requests')}`}>My Requests</Link>
              <Link to="/adopter/contact" className={`nav-link ${isActive('/adopter/contact')}`}>Contact</Link>
            </>
          )}
          
          <button 
            onClick={logout} 
            className="btn btn-outline" 
            style={{ marginLeft: '15px'}}
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;