import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus, Send, Mail } from 'lucide-react';
import './Auth.css';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [step, setStep] = useState(1); // 1 = Email, 2 = Verify OTP
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, sendOtp } = useAuth();
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await sendOtp(email);
      setStep(2);
      alert("OTP Sent! Check your server console window.");
    } catch (err) {
      console.error(err);
      alert("Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, otp);
      navigate('/dashboard'); // Success redirects to dashboard
    } catch (err) {
      console.error(err);
      alert("Invalid OTP or connection failure.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card glass">
        <h2 className="auth-title">{step === 1 ? (isLogin ? 'Welcome Back' : 'Create Account') : 'Verify OTP'}</h2>
        <p className="auth-subtitle">
          {step === 1 
            ? (isLogin ? 'Enter your email to receive an OTP.' : 'Join today using your email.')
            : `We sent a code to ${email}. Check your server logs.`}
        </p>

        {step === 1 ? (
          <form className="auth-form" onSubmit={handleSendOtp}>
            {!isLogin && (
              <div className="input-group">
                <label>Full Name</label>
                <input 
                  type="text" 
                  placeholder="John Doe" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)}
                  required={!isLogin}
                />
              </div>
            )}

            <div className="input-group">
              <label>Email Address</label>
              <input 
                type="email" 
                placeholder="name@example.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>

            <button type="submit" className="btn-primary full-width auth-btn" disabled={loading}>
              {loading ? 'Sending...' : <><Send size={18} /> Continue</>}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleVerifyOtp}>
            <div className="input-group">
              <label>6-Digit OTP</label>
              <input 
                type="text" 
                placeholder="123456" 
                value={otp} 
                onChange={(e) => setOtp(e.target.value)}
                required 
                maxLength="6"
              />
            </div>

            <button type="submit" className="btn-primary full-width auth-btn" disabled={loading}>
              {loading ? 'Verifying...' : <><LogIn size={18} /> Sign In</>}
            </button>
          </form>
        )}

        <div className="auth-footer" style={{marginTop: '2rem'}}>
          {step === 1 ? (
            <p>
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button className="text-link" onClick={() => setIsLogin(!isLogin)}>
                {isLogin ? 'Sign up' : 'Log in'}
              </button>
            </p>
          ) : (
            <p>
              Didn't receive the code? 
              <button className="text-link" style={{marginLeft: '5px'}} onClick={() => setStep(1)}>
                Go Back
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
