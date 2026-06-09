import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Settings = () => {
  const { logoUrl, refreshLogo } = useAuth();
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(logoUrl || '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Sync preview url when logoUrl changes from context (e.g. after load or reset)
  useEffect(() => {
    if (!file) {
      setPreviewUrl(logoUrl || '');
    }
  }, [logoUrl, file]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setError('');
    setSuccess('');

    // Check file size (2MB = 2097152 bytes)
    if (selectedFile.size > 2 * 1024 * 1024) {
      setError('Logo file size must be less than 2MB.');
      setFile(null);
      setPreviewUrl(logoUrl || '');
      return;
    }

    // Check file type
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'];
    const extension = selectedFile.name.split('.').pop().toLowerCase();
    const validExtensions = ['png', 'jpg', 'jpeg', 'svg'];
    
    const isValidType = validTypes.includes(selectedFile.type) || validExtensions.includes(extension);
    
    if (!isValidType) {
      setError('Only SVG, PNG, and JPG/JPEG files are supported.');
      setFile(null);
      setPreviewUrl(logoUrl || '');
      return;
    }

    setFile(selectedFile);
    // Create preview URL
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a logo file first.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    const formData = new FormData();
    formData.append('logo', file);

    try {
      await api.post('/api/settings/logo', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setSuccess('Application logo updated successfully.');
      setFile(null);
      await refreshLogo();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to upload logo.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Are you sure you want to revert to the default logo?')) {
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await api.delete('/api/settings/logo');
      setSuccess('Logo reverted to default.');
      setFile(null);
      await refreshLogo();
    } catch (err) {
      console.error(err);
      setError('Failed to reset logo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 className="title-gradient" style={{ fontSize: '1.5rem' }}>Application Settings</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Configure system identity, upload custom corporate branding and manage assets.</p>
        </div>
      </div>

      {error && <div className="alert alert-danger" style={{ marginBottom: '1.5rem' }}>{error}</div>}
      {success && <div className="alert alert-success" style={{ marginBottom: '1.5rem' }}>{success}</div>}

      <div className="table-container" style={{ padding: '1rem 1.25rem' }}>
        <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--primary)' }}>
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M21 12H3M12 3v18" />
          </svg>
          Dynamic Logo Customization
        </h3>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          
          {/* Controls column */}
          <div style={{ flex: '1 1 320px', minWidth: '0' }}>
            <form onSubmit={handleSubmit}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label" htmlFor="logo-upload-input">Select Corporate Logo</label>
                <div style={{
                  border: '2px dashed var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1rem',
                  textAlign: 'center',
                  background: 'var(--bg-tertiary)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
                onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                onClick={() => document.getElementById('logo-upload-input').click()}
                >
                  <input 
                    type="file" 
                    id="logo-upload-input" 
                    accept=".png,.jpg,.jpeg,.svg" 
                    style={{ display: 'none' }} 
                    onChange={handleFileChange}
                  />
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
                  </svg>
                  <h4 style={{ fontSize: '0.9rem', marginBottom: '0.15rem', wordBreak: 'break-all' }}>
                    {file ? file.name : 'Choose file or drag here'}
                  </h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Supports PNG, JPG, JPEG or SVG (Max 2MB)
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  disabled={!file || loading}
                  style={{ flex: '1 1 auto', minWidth: '110px', padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                >
                  {loading ? 'Saving Logo...' : 'Apply Logo'}
                </button>
                
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={handleReset}
                  disabled={loading || !logoUrl}
                  style={{ flex: '1 1 auto', minWidth: '110px', padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                >
                  Reset Default
                </button>
              </div>
            </form>
          </div>

          {/* Preview column */}
          <div style={{ flex: '1 1 220px', display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: '0' }}>
            <label className="form-label">Active Preview</label>
            <div style={{ 
              width: '100%', 
              height: '140px', 
              background: 'white', 
              border: '1px solid var(--border-color)', 
              borderRadius: 'var(--radius-md)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              overflow: 'hidden',
              padding: '0.75rem',
              boxShadow: 'var(--shadow-sm)',
              position: 'relative'
            }}>
              {previewUrl ? (
                <img 
                  src={previewUrl} 
                  alt="Logo Preview" 
                  style={{ 
                    maxWidth: '100%', 
                    maxHeight: '100%', 
                    objectFit: 'contain' 
                  }} 
                />
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '0.5rem', opacity: 0.5 }}>
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="M21 12H3M12 3v18" />
                  </svg>
                  <p style={{ fontSize: '0.8rem' }}>Default System Icon</p>
                </div>
              )}
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              Preview shows how the logo will appear scaled on a white background.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Settings;
