import { Link, useLocation } from 'react-router-dom';
import { Search, LayoutDashboard, ShoppingBag, ArrowRightLeft, User, Heart, Bell, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './Navbar.css';

const Navbar = () => {
  const location = useLocation();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar glass">
      <div className="nav-container">
        <Link to="/" className="nav-brand">
          <div className="brand-icon">
            <LayoutDashboard size={24} color="var(--accent-color)" />
          </div>
          <span className="brand-text">CompareX</span>
        </Link>
        
        <div className="nav-links">
          <Link to="/" className={`nav-item ${isActive('/')}`}>Home</Link>
          <Link to="/products" className={`nav-item ${isActive('/products')}`}>
            <ShoppingBag size={18} />
            Products
          </Link>
          <Link to="/compare" className={`nav-item ${isActive('/compare')}`}>
            <ArrowRightLeft size={18} />
            Compare
          </Link>
        </div>

        <div className="nav-actions">
          <div className="search-bar">
            <Search size={18} className="search-icon" />
            <input type="text" placeholder="Search products..." />
          </div>
          <div className="nav-icons">
            <button className="icon-btn" onClick={toggleTheme} title="Toggle Dark/Light Mode">
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            {user ? (
              <>
                <Link to="/wishlist" className="icon-btn">
                  <Heart size={20} />
                </Link>
                <Link to="/alerts" className="icon-btn">
                  <Bell size={20} />
                  <span className="notification-dot"></span>
                </Link>
                <Link to="/dashboard" className="profile-btn">
                  <User size={20} />
                </Link>
              </>
            ) : (
              <Link to="/login" className="btn-primary btn-sm" style={{textDecoration: 'none'}}>
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
