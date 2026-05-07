import React, { useState, useEffect } from 'react';
import { Settings, LogOut, Bell, Heart, Activity, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState({
    activeAlerts: 0,
    savedWishlist: 0,
    recentComparisons: 0,
    userName: user?.name || 'User'
  });

  useEffect(() => {
    if (user?.id) {
      fetch(`http://localhost:8080/api/users/${user.id}/stats`)
        .then(res => res.json())
        .then(data => setStats(data))
        .catch(err => console.error(err));
    }
  }, [user]);

  if (!user) return <p>Loading Dashboard...</p>;

  return (
    <div className="dashboard-container">
      <div className="dashboard-sidebar glass">
        <div className="user-profile">
          <div className="profile-avatar">{stats.userName.charAt(0)}</div>
          <div className="profile-info">
            <h3>{stats.userName}</h3>
            <p>{user.email}</p>
          </div>
        </div>
        
        <nav className="dashboard-nav">
          <Link to="/dashboard" className="dash-nav-item active">
            <Activity size={18} /> Overview
          </Link>
          <Link to="/wishlist" className="dash-nav-item">
            <Heart size={18} /> My Wishlist
          </Link>
          <Link to="/alerts" className="dash-nav-item">
            <Bell size={18} /> Price Alerts
          </Link>
          <button className="dash-nav-item">
            <Settings size={18} /> Settings
          </button>
        </nav>

        <div className="dashboard-footer">
          <button className="dash-nav-item text-danger" onClick={logout}>
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </div>

      <div className="dashboard-main">
        <h1 className="page-title">Welcome back, {stats.userName.split(' ')[0]}!</h1>
        <p className="page-subtitle">Here's a quick overview of your activity tracked right from the Database.</p>
        
        <div className="stats-grid">
          <div className="stat-card glass">
            <div className="stat-icon alert-icon">
              <Bell size={24} />
            </div>
            <div className="stat-content">
              <h3>Active Alerts</h3>
              <p className="stat-value">{stats.activeAlerts}</p>
            </div>
          </div>
          
          <div className="stat-card glass">
            <div className="stat-icon wishlist-icon">
              <Heart size={24} />
            </div>
            <div className="stat-content">
              <h3>Saved Items</h3>
              <p className="stat-value">{stats.savedWishlist}</p>
            </div>
          </div>
          
          <div className="stat-card glass">
            <div className="stat-icon compare-icon">
              <Search size={24} />
            </div>
            <div className="stat-content">
              <h3>Recent Searches</h3>
              <p className="stat-value">{stats.recentComparisons}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
