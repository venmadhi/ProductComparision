import { Link } from 'react-router-dom';
import { ArrowRight, Star, Shield, Zap } from 'lucide-react';
import './Home.css';

const Home = () => {
  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">

          <h1 className="hero-title">
            Make Smarter Choices with <br />
            <span className="accent-text">AI-Powered Comparisons</span>
          </h1>
          <p className="hero-subtitle">
            Instantly compare features, prices, and reviews across thousands of products.
            Find the perfect match for your needs in seconds.
          </p>
          <div className="hero-actions">
            <Link to="/products" className="btn-primary">
              Explore Products <ArrowRight size={18} />
            </Link>
            <Link to="/compare" className="btn-secondary">
              Start Comparing
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="feature-card glass">
          <div className="feature-icon">
            <Zap size={24} />
          </div>
          <h3>Lightning Fast</h3>
          <p>Get instant insights and side-by-side data without opening dozens of tabs.</p>
        </div>
        <div className="feature-card glass">
          <div className="feature-icon">
            <Star size={24} />
          </div>
          <h3>Unbiased Reviews</h3>
          <p>Aggregated ratings from verified buyers to give you the real picture.</p>
        </div>
        <div className="feature-card glass">
          <div className="feature-icon">
            <Shield size={24} />
          </div>
          <h3>Secure & Private</h3>
          <p>Your search history and comparisons are kept private and secure.</p>
        </div>
      </section>
    </div>
  );
};

export default Home;
