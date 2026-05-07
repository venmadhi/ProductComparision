
import React, { useState } from 'react';
import { Check, X, Link as LinkIcon, Loader2 } from 'lucide-react';
import './Compare.css';
import './CompareImport.css';

const INITIAL_MOCK_COMPARISON = [
  {
    id: 1,
    name: 'MacBook Pro 16"',
    price: '$3,499',
    brand: 'Apple',
    image: '💻',
    specs: {
      processor: 'M3 Max',
      ram: '36GB Unified',
      storage: '1TB SSD',
      display: '16.2" Liquid Retina XDR',
      battery: 'Up to 22 hours',
      weight: '4.8 lbs'
    }
  },
  {
    id: 2,
    name: 'Dell XPS 15',
    price: '$2,199',
    brand: 'Dell',
    image: '🖥️',
    specs: {
      processor: 'Intel Core i9',
      ram: '32GB DDR5',
      storage: '1TB NVMe',
      display: '15.6" OLED Touch',
      battery: 'Up to 14 hours',
      weight: '4.2 lbs'
    }
  }
];

const Compare = () => {
  const [products, setProducts] = useState(INITIAL_MOCK_COMPARISON);
  const [importUrl, setImportUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [aiRecommendation, setAiRecommendation] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  React.useEffect(() => {
    if (products.length >= 2) {
      setAiLoading(true);
      fetch('http://localhost:8080/api/products/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(products.map(p => p.id))
      })
      .then(res => res.json())
      .then(data => {
         setAiRecommendation(data.recommendation);
         setAiLoading(false);
      })
      .catch(err => {
         console.error("AI Error:", err);
         setAiLoading(false);
      });
    } else {
      setAiRecommendation(null);
    }
  }, [products]);

  const handleImport = async (e) => {
    e.preventDefault();
    if (!importUrl) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:8080/api/products/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: importUrl })
      });

      if (!response.ok) {
        throw new Error('Failed to import product. Backend might not be running or URL is invalid.');
      }

      const scrapedData = await response.json();
      
      // Map backend Product fields to our comparison format
      const newProduct = {
        id: scrapedData.id || Date.now(),
        name: scrapedData.name || 'Unknown Product',
        price: scrapedData.price !== 'Price not found' ? scrapedData.price : 'N/A',
        brand: scrapedData.brand || 'Unknown',
        image: scrapedData.imageUrl ? <img src={scrapedData.imageUrl} alt="product" width="80" /> : '📦',
        specs: {
          processor: 'Unknown',
          ram: 'Unknown',
          storage: 'Unknown',
          display: 'Unknown',
          battery: 'Unknown',
          weight: 'Unknown'
        }
      };

      setProducts(prev => [...prev, newProduct]);
      setImportUrl('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="compare-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Compare Products</h1>
          <p className="page-subtitle">Paste a product URL to add it to your comparison.</p>
        </div>
        <button className="btn-secondary" onClick={() => setProducts([])}>Clear All</button>
      </div>

      <div className="import-section glass">
        <form onSubmit={handleImport} className="import-form">
          <LinkIcon size={20} className="import-icon" />
          <input 
            type="url" 
            placeholder="Paste URL from Amazon, BestBuy, etc..." 
            value={importUrl}
            onChange={(e) => setImportUrl(e.target.value)}
            required
            className="import-input"
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <Loader2 className="spinner" size={18} /> : 'Import to Compare'}
          </button>
        </form>
        {error && <p className="error-text text-danger mt-2">{error}</p>}
      </div>

      {products.length === 0 ? (
        <div className="empty-state glass" style={{marginTop: '2rem'}}>
          <div className="empty-icon">⚖️</div>
          <h2>Nothing to compare</h2>
          <p>Import a product using the URL bar above to get started.</p>
        </div>
      ) : (
        <div className="compare-table-wrapper" style={{marginTop: '2rem'}}>
          
          {(aiRecommendation || aiLoading) && (
            <div className="glass" style={{padding: '1.5rem', marginBottom: '2rem', borderLeft: '4px solid var(--accent-color)', background: 'rgba(37, 99, 235, 0.1)'}}>
               <h3 style={{display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--accent-color)'}}>
                 ✨ AI Recommendation Engine
               </h3>
               {aiLoading ? (
                 <p style={{animation: 'pulse 1.5s infinite'}}>Analyzing specifications to find the best value...</p>
               ) : (
                 <p style={{lineHeight: '1.6'}}>{aiRecommendation}</p>
               )}
            </div>
          )}

          <table className="compare-table glass">
            <thead>
              <tr>
                <th className="feature-header">Features</th>
                {products.map(product => (
                  <th key={product.id} className="product-header">
                    <div className="compare-product-card">
                      <div className="compare-image">{product.image}</div>
                      <span className="brand-tag">{product.brand}</span>
                      <h3>{product.name}</h3>
                      <p className="compare-price">{product.price}</p>
                      <button className="btn-primary btn-sm">Buy Now</button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="section-row">
                <td colSpan={products.length + 1}>Core Specifications</td>
              </tr>
              <tr>
                <td className="feature-name">Processor</td>
                {products.map(p => <td key={p.id}>{p.specs?.processor || 'N/A'}</td>)}
              </tr>
              <tr>
                <td className="feature-name">Memory (RAM)</td>
                {products.map(p => <td key={p.id}>{p.specs?.ram || 'N/A'}</td>)}
              </tr>
              <tr>
                <td className="feature-name">Storage</td>
                {products.map(p => <td key={p.id}>{p.specs?.storage || 'N/A'}</td>)}
              </tr>
              <tr className="section-row">
                <td colSpan={products.length + 1}>Display & Build</td>
              </tr>
              <tr>
                <td className="feature-name">Display</td>
                {products.map(p => <td key={p.id}>{p.specs?.display || 'N/A'}</td>)}
              </tr>
              <tr>
                <td className="feature-name">Weight</td>
                {products.map(p => <td key={p.id}>{p.specs?.weight || 'N/A'}</td>)}
              </tr>
              <tr>
                <td className="feature-name">Battery Life</td>
                {products.map(p => <td key={p.id}>{p.specs?.battery || 'N/A'}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Compare;
