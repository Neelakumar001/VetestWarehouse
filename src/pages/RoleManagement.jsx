import React, { useState, useEffect } from 'react';
import api from '../services/api';

const RoleManagement = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Modals state
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add', 'edit'
  const [selectedRole, setSelectedRole] = useState(null);
  const [modalError, setModalError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/roles');
      setRoles(response.data);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Could not fetch security roles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const openAddModal = () => {
    setModalMode('add');
    setFormData({ name: '', description: '' });
    setModalError('');
    setShowModal(true);
  };

  const openEditModal = (role) => {
    setModalMode('edit');
    setSelectedRole(role);
    setFormData({
      name: role.name.replace('ROLE_', ''),
      description: role.description || ''
    });
    setModalError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    if (!formData.name.trim()) {
      setModalError('Role name is required');
      return;
    }

    try {
      if (modalMode === 'add') {
        await api.post('/api/roles', formData);
      } else {
        await api.put(`/api/roles/${selectedRole.id}`, formData);
      }
      setShowModal(false);
      fetchRoles();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setModalError(err.response.data.message);
      } else {
        setModalError('Failed to save role details.');
      }
    }
  };

  const handleDelete = async (role) => {
    if (role.name === 'ROLE_ADMIN' || role.name === 'ROLE_VIEWER') {
      alert('The core default roles (ROLE_ADMIN, ROLE_VIEWER) cannot be deleted.');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete role "${role.name}"?`)) {
      return;
    }

    try {
      await api.delete(`/api/roles/${role.id}`);
      fetchRoles();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        alert(err.response.data.message);
      } else {
        alert('Failed to delete role.');
      }
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 className="title-gradient" style={{ fontSize: '1.5rem' }}>Roles & Security</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Configure system authorization roles and permissions mappings.</p>
        </div>
        <button onClick={openAddModal} className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <span>Create Role</span>
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="table-container">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Role Name</th>
                <th>Description</th>
                <th>Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>Loading roles metadata...</td>
                </tr>
              ) : roles.length > 0 ? (
                roles.map((row) => (
                  <tr key={row.id}>
                    <td>{row.id}</td>
                    <td style={{ fontWeight: 600 }}>
                      <span className={`badge ${row.name === 'ROLE_ADMIN' ? 'badge-admin' : 'badge-viewer'}`}>
                        {row.name}
                      </span>
                    </td>
                    <td>{row.description || 'No description provided.'}</td>
                    <td>
                      {row.name === 'ROLE_ADMIN' || row.name === 'ROLE_VIEWER' ? (
                        <span style={{ fontSize: '0.8rem', color: 'var(--warning)', fontWeight: 600 }}>SYSTEM DEFAULT</span>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>CUSTOM</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <button onClick={() => openEditModal(row)} className="btn btn-primary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>
                          Edit
                        </button>
                        {row.name !== 'ROLE_ADMIN' && row.name !== 'ROLE_VIEWER' ? (
                          <button onClick={() => handleDelete(row)} className="btn btn-danger" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>
                            Delete
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Non-deletable</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>No role configurations found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-normal" style={{ maxWidth: '500px', height: 'auto', maxHeight: '90vh' }}>
            <div className="modal-header modal-header-sticky">
              <h3>{modalMode === 'add' ? 'Create Custom Role' : `Edit Role: ${selectedRole?.name}`}</h3>
              <button onClick={() => setShowModal(false)} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', background: 'transparent', border: 'none', fontSize: '1.25rem' }}>
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="modal-body-scrollable">
                {modalError && <div className="alert alert-danger">{modalError}</div>}
                
                <div className="form-group">
                  <label className="form-label">Role Name *</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.9rem' }}>ROLE_</span>
                    <input 
                      type="text" 
                      placeholder="e.g. MANAGER" 
                      className="form-control" 
                      required
                      disabled={modalMode === 'edit' && (selectedRole?.name === 'ROLE_ADMIN' || selectedRole?.name === 'ROLE_VIEWER')}
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    Standard security prefix ROLE_ will be appended automatically.
                  </span>
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea 
                    placeholder="Describe role privileges..." 
                    className="form-control" 
                    rows="2"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </div>
              <div className="modal-footer modal-footer-sticky">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
                  {modalMode === 'add' ? 'Create Role' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoleManagement;
