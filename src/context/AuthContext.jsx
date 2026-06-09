import React, { createContext, useContext, useState, useEffect } from 'react';
import api, { API_BASE_URL } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [logoUrl, setLogoUrl] = useState('');

  const fetchLogo = async () => {
    try {
      const response = await api.get('/api/settings/logo');
      if (response.data && response.data.logoPath) {
        const path = response.data.logoPath;
        if (path.startsWith('http://') || path.startsWith('https://')) {
          setLogoUrl(path);
        } else {
          setLogoUrl(`${API_BASE_URL}${path}`);
        }
      } else {
        setLogoUrl('');
      }
    } catch (err) {
      console.error('Error fetching logo:', err);
      setLogoUrl('');
    }
  };

  useEffect(() => {
    // Rehydrate session from localStorage
    const savedToken = localStorage.getItem('jwt_token');
    const savedProfile = localStorage.getItem('user_profile');

    if (savedToken && savedProfile) {
      try {
        setUser(JSON.parse(savedProfile));
      } catch (err) {
        // Corrupt entry, cleanup
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('user_profile');
      }
    }
    setLoading(false);
    fetchLogo();
  }, []);

  const login = async (username, password) => {
    try {
      const response = await api.post('/api/auth/login', { username, password });
      const { token, id, roles } = response.data;

      const profile = { id, username, roles };
      localStorage.setItem('jwt_token', token);
      localStorage.setItem('user_profile', JSON.stringify(profile));
      setUser(profile);

      return profile;
    } catch (err) {
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user_profile');
    setUser(null);
  };

  const isAdmin = () => {
    return user && user.roles && user.roles.includes('ROLE_ADMIN');
  };

  const isViewer = () => {
    return user && user.roles && user.roles.includes('ROLE_VIEWER');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAdmin, isViewer, logoUrl, refreshLogo: fetchLogo }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
};
