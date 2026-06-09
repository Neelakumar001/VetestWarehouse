import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../services/api';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, logoUrl } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please fill in all credentials');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await login(username, password);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else if (err.response && err.response.status === 401) {
        setError('Invalid username or password');
      } else {
        setError('Server connection failed. Try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      width: '100vw',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at 50% 50%, #f8fafc 0%, #e2e8f0 100%)',
      padding: '1rem',
      position: 'relative',
      overflow: 'hidden',
      fontFamily: "'Inter', sans-serif",
      boxSizing: 'border-box'
    }}>
      
      {/* CSS stylesheet for Split Responsiveness and Premium UI elements */}
      <style dangerouslySetInnerHTML={{__html: `
        * {
          box-sizing: border-box;
        }
        .login-card-split {
          display: flex;
          flex-direction: row;
          width: 92%;
          max-width: 800px;
          background: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.8);
          border-radius: 20px;
          box-shadow: 
            0 30px 60px -15px rgba(15, 23, 42, 0.12), 
            0 0 50px -5px rgba(34, 193, 195, 0.06), 
            0 0 0 1px rgba(15, 23, 42, 0.02);
          overflow: hidden;
          z-index: 1;
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .login-card-split:hover {
          box-shadow: 
            0 35px 70px -10px rgba(15, 23, 42, 0.16), 
            0 0 60px 0px rgba(34, 193, 195, 0.12), 
            0 0 0 1px rgba(15, 23, 42, 0.03);
          transform: translateY(-2px);
        }
        .login-left-pane {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 1.75rem 1.5rem;
          background: linear-gradient(185deg, #ffffff 0%, #f8fafc 100%);
          border-right: 1px solid rgba(15, 23, 42, 0.04);
        }
        .login-illustration {
          width: 100%;
          max-width: 200px;
          height: auto;
          margin-top: 0.75rem;
          object-fit: contain;
          filter: drop-shadow(0 15px 30px rgba(34, 193, 195, 0.15));
          animation: float 6s ease-in-out infinite;
        }
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
          100% { transform: translateY(0px); }
        }
        .login-right-pane {
          flex: 1.1;
          padding: 1.75rem 2.25rem;
          display: flex;
          flex-direction: column;
          justify-content: center;
          background-color: #ffffff;
        }
        .login-input {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 2.85rem;
          border-radius: 12px;
          font-size: 0.9rem;
          border: 1px solid #E2E8F0;
          background-color: #ffffff;
          outline: none;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          font-family: 'Inter', sans-serif;
          color: #1E293B;
        }
        .login-input:hover {
          border-color: #CBD5E1;
        }
        .login-input:focus {
          border-color: #22C1C3;
          box-shadow: 0 0 0 4px rgba(34, 193, 195, 0.12);
        }
        .login-input-password {
          padding-right: 2.85rem;
        }
        .password-toggle-btn {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          background: transparent;
          border: none;
          cursor: pointer;
          color: #9CA3AF;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.25rem;
          outline: none;
          transition: color 0.2s ease;
        }
        .password-toggle-btn:hover {
          color: #22C1C3;
        }
        .remember-checkbox {
          width: 16px;
          height: 16px;
          border-radius: 4px;
          border: 1px solid #CBD5E1;
          cursor: pointer;
          accent-color: #22C1C3;
          transition: all 0.2s ease;
        }
        @media (max-width: 768px) {
          .login-illustration {
            display: none !important;
          }
          .login-card-split {
            flex-direction: column;
            max-width: 400px;
            max-height: calc(100vh - 4.5rem);
            border-radius: 20px;
          }
          .login-left-pane {
            padding: 2rem 2rem 0.5rem 2rem;
            border-right: none;
            border-bottom: 1px solid rgba(15, 23, 42, 0.04);
          }
          .login-right-pane {
            padding: 1.5rem 2rem 2.5rem 2rem;
          }
        }
        @media (max-width: 480px) {
          .login-card-split {
            width: 92%;
          }
          .login-left-pane {
            padding: 1.5rem 1.5rem 0.5rem 1.5rem;
          }
          .login-right-pane {
            padding: 1.25rem 1.5rem 2rem 1.5rem;
          }
        }
      `}} />

      {/* Background SVG Definitions */}
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="bgTealGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#22C1C3" />
            <stop offset="100%" stopColor="#4DA8FF" />
          </linearGradient>
          <linearGradient id="bgBlueGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4DA8FF" />
            <stop offset="100%" stopColor="#1E4DB7" />
          </linearGradient>
        </defs>
      </svg>

      {/* Abstract Background Curves - Bottom Left */}
      <svg 
        style={{ position: 'absolute', bottom: '-40px', left: '-40px', width: '380px', height: '380px', pointerEvents: 'none', zIndex: 0 }} 
        viewBox="0 0 100 100" 
        preserveAspectRatio="none"
      >
        <path d="M 0 100 C 40 100, 65 75, 45 45 C 30 20, 10 5, 0 0 Z" fill="url(#bgTealGrad)" opacity="0.04" />
        <path d="M 0 100 C 30 100, 50 85, 35 60 C 25 40, 10 10, 0 15 Z" fill="url(#bgBlueGrad)" opacity="0.05" />
        <path d="M 0 100 C 20 100, 28 92, 28 80 C 28 70, 15 55, 0 50 Z" fill="#22C1C3" opacity="0.06" />
      </svg>

      {/* Abstract Background Curves - Bottom Right */}
      <svg 
        style={{ position: 'absolute', bottom: '-40px', right: '-40px', width: '380px', height: '380px', pointerEvents: 'none', zIndex: 0 }} 
        viewBox="0 0 100 100" 
        preserveAspectRatio="none"
      >
        <path d="M 100 100 C 60 100, 35 75, 55 45 C 70 20, 90 5, 100 0 Z" fill="url(#bgTealGrad)" opacity="0.04" />
        <path d="M 100 100 C 70 100, 50 85, 65 60 C 75 40, 90 10, 100 15 Z" fill="url(#bgBlueGrad)" opacity="0.05" />
        <path d="M 100 100 C 80 100, 72 92, 72 80 C 72 70, 85 55, 100 50 Z" fill="#1E4DB7" opacity="0.05" />
      </svg>

      {/* Main Split Login Card */}
      <div className="login-card-split">
        
        {/* Left Column - Dynamic Logo, Title and Subtitle */}
        <div className="login-left-pane">
          {logoUrl ? (
            <img 
              src={logoUrl} 
              alt="Vetest Logo" 
              style={{ 
                height: '60px', 
                width: 'auto', 
                maxWidth: '240px',
                objectFit: 'contain',
                marginBottom: '1rem'
              }} 
            />
          ) : (
            <div style={{ display: 'inline-flex', padding: '0.75rem', borderRadius: '12px', background: 'rgba(34, 193, 195, 0.1)', color: '#22C1C3', marginBottom: '1rem' }}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M21 12H3M12 3v18" />
              </svg>
            </div>
          )}
          
          <h2 style={{
            fontFamily: "'Outfit', 'Inter', sans-serif",
            fontSize: '1.75rem',
            fontWeight: '800',
            color: '#1E293B',
            marginBottom: '0.25rem',
            letterSpacing: '-0.025em',
            textAlign: 'center'
          }}>
            <span style={{ background: 'linear-gradient(135deg, #22C1C3 0%, #1E4DB7 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Stock Manager
            </span>
          </h2>
          <p style={{
            color: '#64748B',
            fontSize: '0.875rem',
            fontWeight: '500',
            textAlign: 'center',
            lineHeight: '1.4',
            marginBottom: '0.75rem'
          }}>
            Enterprise Inventory Tracking System
          </p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '60%', margin: '0.5rem 0 0.75rem 0' }}>
            <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(34, 193, 195, 0.3), transparent)' }} />
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#22C1C3', margin: '0 0.5rem' }} />
            <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, transparent, rgba(34, 193, 195, 0.3), transparent)' }} />
          </div>
          <img 
            src={`${API_BASE_URL}/api/uploads/login_illustration.png`} 
            alt="Stock Manager Illustration" 
            className="login-illustration"
          />
        </div>

        {/* Right Column - User Credentials Form */}
        <div className="login-right-pane">
          {error && (
            <div style={{
              padding: '0.6rem 0.85rem',
              borderRadius: '10px',
              fontSize: '0.8rem',
              fontWeight: '500',
              marginBottom: '0.75rem',
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.15)',
              color: '#dc2626'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            
            {/* Username */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.825rem', fontWeight: '600', color: '#475569' }} htmlFor="username">
                Username
              </label>
              <div style={{ position: 'relative' }}>
                <svg 
                  width="16" 
                  height="16" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="#9CA3AF" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                  style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }}
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <input
                  type="text"
                  id="username"
                  className="login-input"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.825rem', fontWeight: '600', color: '#475569' }} htmlFor="password">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <svg 
                  width="16" 
                  height="16" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="#9CA3AF" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                  style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }}
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  className="login-input login-input-password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="password-toggle-btn"
                >
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C1C3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me Row */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '0.8rem',
              marginTop: '0.1rem'
            }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', color: '#64748B', fontWeight: '500' }}>
                <input 
                  type="checkbox" 
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="remember-checkbox"
                />
                <span>Remember me</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              style={{
                width: '100%',
                padding: '0.8rem',
                borderRadius: '12px',
                fontSize: '0.95rem',
                fontWeight: '700',
                border: 'none',
                color: '#ffffff',
                background: 'linear-gradient(135deg, #22C1C3 0%, #1e87d1 50%, #1E4DB7 100%)',
                boxShadow: isHovered 
                  ? '0 10px 25px -5px rgba(30, 77, 183, 0.35), 0 8px 20px -6px rgba(34, 193, 195, 0.3)' 
                  : '0 4px 14px -4px rgba(30, 77, 183, 0.3), 0 4px 10px -5px rgba(34, 193, 195, 0.2)',
                cursor: 'pointer',
                transform: isHovered ? 'translateY(-2px) scale(1.01)' : 'translateY(0) scale(1)',
                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                outline: 'none',
                marginTop: '0.25rem',
                letterSpacing: '0.02em'
              }}
            >
              {loading ? 'Verifying Account...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>

      {/* External Footer */}
      <div style={{
        position: 'absolute',
        bottom: '1.25rem',
        left: 0,
        right: 0,
        textAlign: 'center',
        fontSize: '0.75rem',
        color: '#94A3B8',
        fontWeight: '500',
        zIndex: 1
      }}>
        © 2026 Vetest. All rights reserved.
      </div>
    </div>
  );
};

export default Login;
