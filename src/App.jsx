import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import InStock from './pages/InStock';
import OutStock from './pages/OutStock';
import UserManagement from './pages/UserManagement';
import RoleManagement from './pages/RoleManagement';
import Settings from './pages/Settings';
import Unauthorized from './pages/Unauthorized';

// Private Route: Redirects to /login if not authenticated
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'var(--bg-primary)' }}>
        <p style={{ color: 'var(--text-muted)' }}>Checking authorization...</p>
      </div>
    );
  }

  return user ? <Layout>{children}</Layout> : <Navigate to="/login" replace />;
};

// Admin Route: Redirects to /dashboard if user is not an Admin
const AdminRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'var(--bg-primary)' }}>
        <p style={{ color: 'var(--text-muted)' }}>Verifying access level...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return isAdmin() ? <Layout>{children}</Layout> : <Navigate to="/unauthorized" replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<Login />} />

          {/* Protected Routes */}
          <Route 
            path="/dashboard" 
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/in-stock" 
            element={
              <PrivateRoute>
                <InStock />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/out-stock" 
            element={
              <PrivateRoute>
                <OutStock />
              </PrivateRoute>
            } 
          />

          {/* Admin Exclusive Routes */}
          <Route 
            path="/users" 
            element={
              <AdminRoute>
                <UserManagement />
              </AdminRoute>
            } 
          />
          <Route 
            path="/roles" 
            element={
              <AdminRoute>
                <RoleManagement />
              </AdminRoute>
            } 
          />
          <Route 
            path="/settings" 
            element={
              <AdminRoute>
                <Settings />
              </AdminRoute>
            } 
          />

          <Route 
            path="/unauthorized" 
            element={
              <PrivateRoute>
                <Unauthorized />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/403" 
            element={
              <PrivateRoute>
                <Unauthorized />
              </PrivateRoute>
            } 
          />

          {/* Fallbacks */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
