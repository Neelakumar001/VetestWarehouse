import React, { useState, useEffect } from 'react';
import api from '../services/api';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Pagination
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Modals state
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add', 'edit'
  const [selectedUser, setSelectedUser] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  // Reset password state
  const [showResetModal, setShowResetModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [resetError, setResetError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    fullName: '',
    enabled: true,
    roles: ['ROLE_VIEWER']
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/users', {
        params: { page, size, sortBy: 'id', direction: 'asc' }
      });
      setUsers(response.data.content);
      setTotalElements(response.data.totalElements);
      setTotalPages(response.data.totalPages);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Could not fetch system accounts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, size]);

  const openAddModal = () => {
    setModalMode('add');
    setFormData({
      username: '',
      email: '',
      password: '',
      fullName: '',
      enabled: true,
      roles: ['ROLE_VIEWER']
    });
    setValidationErrors({});
    setShowModal(true);
  };

  const openEditModal = (user) => {
    setModalMode('edit');
    setSelectedUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      password: '', // Leave empty unless changing
      fullName: user.fullName || '',
      enabled: user.enabled,
      roles: Array.from(user.roles)
    });
    setValidationErrors({});
    setShowModal(true);
  };

  const handleRoleCheckboxChange = (roleName) => {
    setFormData(prev => {
      const currentRoles = [...prev.roles];
      if (currentRoles.includes(roleName)) {
        return { ...prev, roles: currentRoles.filter(r => r !== roleName) };
      } else {
        return { ...prev, roles: [...currentRoles, roleName] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationErrors({});

    try {
      if (modalMode === 'add') {
        await api.post('/api/users', formData);
      } else {
        // Exclude blank password from update
        const payload = { ...formData };
        if (!payload.password) delete payload.password;
        await api.put(`/api/users/${selectedUser.id}`, payload);
      }
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'object' && !err.response.data.message) {
          setValidationErrors(err.response.data);
        } else {
          setError(err.response.data.message || 'Operation failed.');
          window.scrollTo(0, 0);
        }
      }
    }
  };

  const handleDelete = async (user) => {
    if (user.username === 'admin') {
      alert('The core default administrator account cannot be deleted.');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete user account "${user.username}"?`)) {
      return;
    }

    try {
      await api.delete(`/api/users/${user.id}`);
      fetchUsers();
    } catch (err) {
      console.error(err);
      alert('Failed to delete user.');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError('');
    if (!newPassword.trim()) {
      setResetError('Password cannot be blank');
      return;
    }

    try {
      await api.put(`/api/users/${selectedUser.id}/reset-password`, { password: newPassword });
      alert('Password reset completed successfully.');
      setShowResetModal(false);
      setNewPassword('');
    } catch (err) {
      console.error(err);
      setResetError('Failed to reset user password.');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 className="title-gradient" style={{ fontSize: '1.5rem' }}>User Accounts</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Manage enterprise credentials, security access levels, and assign roles.</p>
        </div>
        <button onClick={openAddModal} className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M20 8v6M23 11h-6" />
          </svg>
          <span>Create User</span>
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="table-container">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Username</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Roles</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>Loading account details...</td>
                </tr>
              ) : users.length > 0 ? (
                users.map((row, index) => (
                  <tr key={row.id}>
                    <td>{page * size + index + 1}</td>
                    <td style={{ fontWeight: 600 }}>{row.username}</td>
                    <td>{row.fullName || 'N/A'}</td>
                    <td>{row.email}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                        {row.roles?.map(r => (
                          <span key={r} className={`badge ${r === 'ROLE_ADMIN' ? 'badge-admin' : 'badge-viewer'}`}>
                            {r.replace('ROLE_', '')}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${row.enabled ? 'badge-success' : 'badge-danger'}`}>
                        {row.enabled ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => openEditModal(row)} className="btn btn-primary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>
                          Edit
                        </button>
                        <button 
                          onClick={() => { setSelectedUser(row); setNewPassword(''); setResetError(''); setShowResetModal(true); }} 
                          className="btn btn-secondary" 
                          style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
                        >
                          Reset PW
                        </button>
                        {row.username !== 'admin' && (
                          <button onClick={() => handleDelete(row)} className="btn btn-danger" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>No user accounts found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="pagination">
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Showing {users.length} of {totalElements} entries
          </span>
          <div className="pagination-buttons">
            <button 
              onClick={() => setPage(prev => Math.max(prev - 1, 0))} 
              className="btn btn-secondary" 
              style={{ padding: '0.35rem 0.75rem' }}
              disabled={page === 0 || loading}
            >
              Previous
            </button>
            <span className="page-num">Page {page + 1} of {totalPages || 1}</span>
            <button 
              onClick={() => setPage(prev => Math.min(prev + 1, totalPages - 1))} 
              className="btn btn-secondary" 
              style={{ padding: '0.35rem 0.75rem' }}
              disabled={page >= totalPages - 1 || loading}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-normal">
            <div className="modal-header modal-header-sticky">
              <h3>{modalMode === 'add' ? 'Create User Account' : `Edit Account Details: ${selectedUser?.username}`}</h3>
              <button onClick={() => setShowModal(false)} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', background: 'transparent', border: 'none', fontSize: '1.25rem' }}>
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="modal-body-scrollable">
                <div className="form-grid-responsive" style={{ marginBottom: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Username *</label>
                    <input 
                      type="text" 
                      placeholder="Enter username" 
                      className="form-control" 
                      required
                      disabled={modalMode === 'edit'}
                      value={formData.username}
                      onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                    />
                    {validationErrors.username && <span style={{ color: 'red', fontSize: '0.75rem' }}>{validationErrors.username}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input 
                      type="text" 
                      placeholder="Employee Full Name" 
                      className="form-control" 
                      value={formData.fullName}
                      onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-grid-responsive" style={{ marginBottom: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input 
                      type="email" 
                      placeholder="e.g. employee@company.com" 
                      className="form-control" 
                      required
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    />
                    {validationErrors.email && <span style={{ color: 'red', fontSize: '0.75rem' }}>{validationErrors.email}</span>}
                  </div>

                  {modalMode === 'add' ? (
                    <div className="form-group">
                      <label className="form-label">Password *</label>
                      <input 
                        type="password" 
                        placeholder="At least 6 characters" 
                        className="form-control" 
                        required
                        value={formData.password}
                        onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                      />
                      {validationErrors.password && <span style={{ color: 'red', fontSize: '0.75rem' }}>{validationErrors.password}</span>}
                    </div>
                  ) : (
                    <div className="form-group" style={{ display: 'none' }}></div>
                  )}
                </div>

                <div className="form-grid-responsive" style={{ marginBottom: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label" style={{ marginBottom: '0.25rem' }}>System Roles (Select at least one)</label>
                    <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.25rem' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={formData.roles.includes('ROLE_ADMIN')}
                          onChange={() => handleRoleCheckboxChange('ROLE_ADMIN')}
                          disabled={selectedUser?.username === 'admin'} // cannot strip roles from master admin
                        />
                        <span style={{ fontSize: '0.85rem' }}>Admin</span>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={formData.roles.includes('ROLE_VIEWER')}
                          onChange={() => handleRoleCheckboxChange('ROLE_VIEWER')}
                        />
                        <span style={{ fontSize: '0.85rem' }}>Viewer</span>
                      </label>
                    </div>
                  </div>

                  <div className="form-group" style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'flex-end', paddingBottom: '0.5rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={formData.enabled}
                        onChange={(e) => setFormData(prev => ({ ...prev, enabled: e.target.checked }))}
                        disabled={selectedUser?.username === 'admin'}
                      />
                      <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>Account Active (Allowed to log in)</span>
                    </label>
                  </div>
                </div>
              </div>
              <div className="modal-footer modal-footer-sticky">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
                  {modalMode === 'add' ? 'Register Account' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {showResetModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-normal" style={{ maxWidth: '400px', height: 'auto', maxHeight: '90vh' }}>
            <div className="modal-header modal-header-sticky">
              <h3>Reset Password</h3>
              <button onClick={() => setShowResetModal(false)} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', background: 'transparent', border: 'none', fontSize: '1.25rem' }}>
                &times;
              </button>
            </div>
            <form onSubmit={handleResetPassword} className="modal-form">
              <div className="modal-body-scrollable">
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  Force change password for user <strong>{selectedUser?.username}</strong>.
                </p>
                {resetError && <div className="alert alert-danger">{resetError}</div>}
                <div className="form-group">
                  <label className="form-label">New Password *</label>
                  <input 
                    type="password" 
                    placeholder="Enter new password" 
                    className="form-control" 
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer modal-footer-sticky">
                <button type="button" onClick={() => setShowResetModal(false)} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Cancel</button>
                <button type="submit" className="btn btn-danger" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Confirm Reset</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
