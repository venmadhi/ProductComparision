import { ShoppingCart, Heart, Plus, Search, Filter } from 'lucide-react';
import './Products.css';

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';

const Products = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filtering States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');

  useEffect(() => {
    fetch('http://localhost:8080/api/products')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch from backend');
        return res.json();
      })
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const addToWishlist = async (productId) => {
    if (!user) return alert("Please sign in to use your Wishlist!");
    try {
      const res = await fetch(`http://localhost:8080/api/users/${user.id}/wishlist/${productId}`, { method: 'POST' });
      if (res.ok) {
        alert("Added to your Wishlist successfully!");
      }
    } catch(err) {
      console.error(err);
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBrand = selectedBrand === 'All' || p.brand === selectedBrand;
      return matchesSearch && matchesBrand;
    });
  }, [products, searchTerm, selectedBrand]);

  const brands = ['All', ...new Set(products.map(p => p.brand).filter(Boolean))];

  return (
    <div className="products-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Explore Products</h1>
          <p className="page-subtitle">Discover top-rated tech devices natively fetched from MongoDB.</p>
        </div>
      </div>
      
      <div className="products-filters glass" style={{ padding: '1rem', marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flexGrow: 1 }}>
          <Search size={18} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            placeholder="Search products by keyword..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '0.6rem 0.6rem 0.6rem 2.5rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--border-color)' }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={18} color="var(--text-secondary)" />
          <select 
            value={selectedBrand} 
            onChange={(e) => setSelectedBrand(e.target.value)}
            style={{ padding: '0.6rem', borderRadius: '8px', background: 'var(--bg-color)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
          >
            {brands.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
      </div>

      {loading && (
        <div className="product-grid">
          {[1,2,3,4].map(n => (
            <div key={n} className="product-card glass" style={{animation: 'pulse 1.5s infinite'}}>
              <div className="product-image-container" style={{background: 'rgba(255,255,255,0.05)'}}></div>
              <div className="product-info">
                <div className="brand-tag" style={{width: '60px', height: '20px', background: 'rgba(255,255,255,0.1)'}}></div>
                <div style={{width: '100%', height: '24px', background: 'rgba(255,255,255,0.1)', marginTop: '0.5rem'}}></div>
              </div>
            </div>
          ))}
        </div>
      )}
      {error && <p className="text-danger">{error}. Make sure the Spring Boot server is running!</p>}
      {!loading && !error && products.length === 0 && (
         <p>No products found in the database. Go to the Compare page to import some via URL!</p>
      )}

      <div className="product-grid">
        {filteredProducts.map((product) => (
          <div key={product.id} className="product-card glass">
            <div className="product-image-container">
              {product.imageUrl ? (
                 <img src={product.imageUrl} alt={product.name} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
              ) : (
                 <div className="product-image-placeholder">📦</div>
              )}
              <button className="like-btn" onClick={() => addToWishlist(product.id)}><Heart size={18} /></button>
            </div>
            
            <div className="product-info">
              <div className="brand-tag">{product.brand || 'Unknown'}</div>
              <h3 className="product-name">{product.name}</h3>
              
              <div className="product-footer" style={{marginTop: '1rem'}}>
                <span className="product-price">{product.price || 'N/A'}</span>
                <div className="action-buttons">
                  <button className="btn-icon" title="Add to Compare">
                    <Plus size={18} />
                  </button>
                  <button className="btn-primary btn-sm">
                    <ShoppingCart size={16} /> Buy
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Helper component for Star icon used in rating
const Star = ({ size, fill, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
  </svg>
);

export default Products;
