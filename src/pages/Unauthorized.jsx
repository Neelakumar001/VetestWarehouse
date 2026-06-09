import React from 'react';
import { useNavigate } from 'react-router-dom';

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '70vh',
      textAlign: 'center',
      padding: '2rem',
      backgroundColor: 'var(--bg-secondary)',
      borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--border-color)',
      boxShadow: 'var(--shadow-md)',
      maxWidth: '600px',
      margin: '4rem auto',
      animation: 'fadeIn 0.5s ease-out'
    }}>
      {/* Access Denied Shield Icon */}
      <div style={{
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '1.5rem',
        color: 'var(--danger)',
        animation: 'pulseGlow 2s infinite alternate'
      }}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <line x1="12" y1="22" x2="12" y2="8" />
          <path d="M12 8a3 3 0 0 0 0 6" />
        </svg>
      </div>

      <h1 className="title-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem', fontWeight: '800' }}>403</h1>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--text-main)' }}>Access Denied</h2>
      
      <p style={{ 
        color: 'var(--text-muted)', 
        maxWidth: '450px', 
        lineHeight: '1.6', 
        marginBottom: '2rem',
        fontSize: '0.975rem'
      }}>
        You do not have the required permissions to view this administration resource. If you believe this is an error, please contact your systems administrator.
      </p>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <button 
          onClick={() => navigate('/dashboard')} 
          className="btn btn-primary"
          style={{ padding: '0.75rem 2rem', borderRadius: 'var(--radius-md)' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '0.25rem' }}>
            <rect x="3" y="3" width="7" height="9" />
            <rect x="14" y="3" width="7" height="5" />
            <rect x="14" y="12" width="7" height="9" />
            <rect x="3" y="16" width="7" height="5" />
          </svg>
          Return to Dashboard
        </button>
      </div>
    </div>
  );
};

export default Unauthorized;
