import React, { useState, useEffect } from 'react';
import { Trash2, ShoppingCart, ArrowRightLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../pages/Products.css';
import './Wishlist.css';

const Wishlist = () => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      fetch(`http://localhost:8080/api/users/${user.id}/wishlist`)
        .then(res => res.json())
        .then(data => {
          setWishlist(data);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [user]);

  const removeFromWishlist = async (productId) => {
    try {
      await fetch(`http://localhost:8080/api/users/${user.id}/wishlist/${productId}`, { method: 'DELETE' });
      setWishlist(wishlist.filter(item => item.id !== productId));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="products-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Wishlist</h1>
          <p className="page-subtitle">Products you've saved for later consideration.</p>
        </div>
        <div className="filters">
          <button className="btn-secondary">
            <ShoppingCart size={18} /> Add All to Cart
          </button>
        </div>
      </div>

      {loading && <p>Loading your saved items...</p>}

      {!loading && wishlist.length === 0 ? (
        <div className="empty-state glass">
          <div className="empty-icon">💔</div>
          <h2>Your wishlist is empty</h2>
          <p>Explore products and click the heart icon to save them here.</p>
        </div>
      ) : (
        <div className="product-grid">
          {wishlist.map((item) => (
            <div key={item.id} className="product-card glass">
              <div className="product-image-container">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
                ) : (
                  <div className="product-image-placeholder">📦</div>
                )}
                <button className="remove-btn" title="Remove from Wishlist" onClick={() => removeFromWishlist(item.id)}>
                  <Trash2 size={16} />
                </button>
              </div>
              
              <div className="product-info">
                <div className="brand-tag">{item.brand || 'Unknown'}</div>
                <h3 className="product-name">{item.name}</h3>
                
                <div className="product-footer" style={{ marginTop: '1rem' }}>
                  <span className="product-price">{item.price || 'N/A'}</span>
                </div>
                
                <div className="wishlist-actions">
                  <button className="btn-secondary full-width">
                    <ArrowRightLeft size={16} /> Compare
                  </button>
                  <button className="btn-primary full-width">
                    <ShoppingCart size={16} /> Buy
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
