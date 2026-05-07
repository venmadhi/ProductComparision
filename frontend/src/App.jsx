import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { Bell } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Products from './pages/Products';
import Compare from './pages/Compare';
import Dashboard from './pages/Dashboard';
import Wishlist from './pages/Wishlist';
import PriceAlerts from './pages/PriceAlerts';
import Auth from './pages/Auth';

function App() {
  const [toastAlert, setToastAlert] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const socket = new SockJS('http://localhost:8080/ws');
    const stompClient = new Client({
      webSocketFactory: () => socket,
      debug: (str) => console.log(str),
      onConnect: () => {
        stompClient.subscribe('/topic/alerts', (msg) => {
          const alertData = JSON.parse(msg.body);
          setToastAlert(alertData);
          // Auto-hide toast after 8 seconds
          setTimeout(() => setToastAlert(null), 8000);
        });
      },
    });
    stompClient.activate();

    return () => {
      stompClient.deactivate();
    };
  }, []);

  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={!user ? <Auth /> : <Navigate to="/dashboard" />} />
          <Route path="/products" element={<Products />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/wishlist" element={user ? <Wishlist /> : <Navigate to="/login" />} />
          <Route path="/alerts" element={user ? <PriceAlerts /> : <Navigate to="/login" />} />
        </Routes>
      </main>

      {/* Global Real-Time Toast Notification */}
      {toastAlert && (
        <div style={{
          position: 'fixed', bottom: '2rem', right: '2rem', background: 'rgba(34, 197, 94, 0.9)',
          backdropFilter: 'blur(10px)', color: 'white', padding: '1rem 1.5rem',
          borderRadius: '1rem', boxShadow: '0 8px 30px rgba(34, 197, 94, 0.3)',
          display: 'flex', alignItems: 'center', gap: '1rem', zIndex: 9999,
          animation: 'slideIn 0.3s ease-out'
        }}>
          <Bell size={24} />
          <div>
            <h4 style={{ margin: 0, fontSize: '1rem' }}>Live Price Drop!</h4>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem' }}>{toastAlert.message}</p>
          </div>
          <button 
            onClick={() => setToastAlert(null)}
            style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', marginLeft: '1rem' }}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
