import React from 'react';
import { BellRing, Trash2, TrendingDown, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './PriceAlerts.css';

const PriceAlerts = () => {
  const { user, setUser } = useAuth();
  const alerts = user?.alerts || [];

  const handleCreateMockAlert = async () => {
    if (!user) return;
    const newAlert = {
      productId: "demo123",
      targetPrice: 99.99,
      triggered: false
    };
    
    try {
      const res = await fetch(`http://localhost:8080/api/users/${user.id}/alerts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAlert)
      });
      if (res.ok) {
        setUser(await res.json()); // Updates whole user object flowing everywhere
      }
    } catch (err) {
       console.error("Alert Error:", err);
    }
  };

  const removeAlert = async (productId) => {
    try {
      const res = await fetch(`http://localhost:8080/api/users/${user.id}/alerts/${productId}`, { method: 'DELETE' });
      if (res.ok) {
        setUser(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="alerts-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Price Alerts</h1>
          <p className="page-subtitle">Set target prices and get notified when deals drop.</p>
        </div>
        <button className="btn-primary" onClick={handleCreateMockAlert}>
          <BellRing size={18} /> Add Dummy Alert
        </button>
      </div>

      <div className="alerts-grid">
        {alerts.length === 0 && <p>No active price alerts set. Use the Add Dummy Alert button to test the database.</p>}
        {alerts.map((alert, idx) => (
          <div key={alert.productId + idx} className={`alert-card glass`}>
            <div className="alert-header">
              <h3 className="alert-product">Product #{alert.productId}</h3>
              <button onClick={() => removeAlert(alert.productId)} className="btn-icon text-danger" title="Delete Alert">
                <Trash2 size={16} />
              </button>
            </div>
            
            {alert.triggered && (
              <div className="alert-banner">
                <TrendingDown size={16} />
                <span>Target price reached!</span>
              </div>
            )}
            
            <div className="alert-details">
              <div className="price-block">
                <span className="price-label">Target Price</span>
                <span className="price-value target-value">${alert.targetPrice}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PriceAlerts;
