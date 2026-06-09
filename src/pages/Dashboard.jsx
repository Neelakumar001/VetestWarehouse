import React, { useState, useEffect } from 'react';
import api from '../services/api';

const formatTxDateTime = (dateTimeStr, fallbackDate) => {
  if (!dateTimeStr) return fallbackDate || 'N/A';
  try {
    const date = new Date(dateTimeStr);
    if (isNaN(date.getTime())) return fallbackDate || dateTimeStr;
    
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const strTime = `${hours}:${minutes} ${ampm}`;
    
    return `${yyyy}-${mm}-${dd} ${strTime}`;
  } catch (e) {
    return fallbackDate || dateTimeStr;
  }
};

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateFilter, setDateFilter] = useState('all_time');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchDashboardData = async (start = startDate, end = endDate, showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      const params = {};
      if (start) params.startDate = start;
      if (end) params.endDate = end;

      const response = await api.get('/api/dashboard/summary', { params });
      setData(response.data);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Could not fetch dashboard summary details.');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData(startDate, endDate, true);

    // Auto-refresh dashboard data every 10 seconds in the background
    const interval = setInterval(() => {
      fetchDashboardData(startDate, endDate, false);
    }, 10000);

    return () => clearInterval(interval);
  }, [startDate, endDate]);

  const handleFilterChange = (e) => {
    const type = e.target.value;
    setDateFilter(type);

    if (type === 'custom') {
      return;
    }

    const today = new Date();
    const todayStr = today.toISOString().substring(0, 10);

    if (type === 'all_time') {
      setStartDate('');
      setEndDate('');
    } else if (type === 'today') {
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (type === 'yesterday') {
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().substring(0, 10);
      setStartDate(yesterdayStr);
      setEndDate(yesterdayStr);
    } else if (type === 'this_week') {
      const day = today.getDay();
      const diff = today.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(today.setDate(diff));
      setStartDate(monday.toISOString().substring(0, 10));
      setEndDate(todayStr);
    } else if (type === 'this_month') {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      const offset = firstDay.getTimezoneOffset();
      const localFirstDay = new Date(firstDay.getTime() - (offset * 60 * 1000));
      setStartDate(localFirstDay.toISOString().substring(0, 10));
      setEndDate(todayStr);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 className="title-gradient" style={{ fontSize: '1.5rem' }}>Warehouse Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Real-time stock equipment inventory counts and status tracker.</p>
        </div>
        
        {/* Date Filter Selection */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.5rem', 
          background: 'var(--bg-card)', 
          padding: '0.35rem 0.75rem', 
          borderRadius: '8px', 
          border: '1px solid var(--border-color)', 
          boxShadow: 'var(--shadow-sm)',
          flexWrap: 'wrap',
          width: '100%',
          maxWidth: 'fit-content'
        }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Filter by Date:</span>
          <select 
            value={dateFilter} 
            onChange={handleFilterChange} 
            className="form-control" 
            style={{ minWidth: '120px', width: 'auto', padding: '0.25rem 0.5rem', fontSize: '0.8rem', borderRadius: '6px' }}
          >
            <option value="all_time">All-Time</option>
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="this_week">This Week</option>
            <option value="this_month">This Month</option>
            <option value="custom">Custom Range</option>
          </select>

          {dateFilter === 'custom' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              <input 
                type="date" 
                className="form-control" 
                style={{ padding: '0.2rem 0.4rem', width: '120px', fontSize: '0.8rem' }} 
                value={startDate} 
                onChange={(e) => setStartDate(e.target.value)} 
              />
              <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>to</span>
              <input 
                type="date" 
                className="form-control" 
                style={{ padding: '0.2rem 0.4rem', width: '120px', fontSize: '0.8rem' }} 
                value={endDate} 
                onChange={(e) => setEndDate(e.target.value)} 
              />
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '40vh' }}>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>Loading summary and statistics...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : (
        <>
          {/* Metrics Cards */}
          <section className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
            <div className="stat-card" style={{ borderLeft: '4px solid var(--success)', padding: '0.85rem 1rem', borderRadius: '8px', background: 'var(--bg-card)', boxShadow: 'var(--shadow-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="stat-info">
                <h3 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
                  Stock Records Count
                </h3>
                <p style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0.25rem 0', color: 'var(--text-main)' }}>
                  {data?.totalInStockCount || 0}
                </p>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {startDate || endDate ? `Period: ${startDate || 'Start'} ➜ ${endDate || 'End'}` : 'All-time stock records'}
                </span>
              </div>
              <div className="stat-icon icon-emerald" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </div>
            </div>
            <div className="stat-card" style={{ borderLeft: '4px solid var(--danger)', padding: '0.85rem 1rem', borderRadius: '8px', background: 'var(--bg-card)', boxShadow: 'var(--shadow-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="stat-info">
                <h3 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
                  OutStock Records Count
                </h3>
                <p style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0.25rem 0', color: 'var(--text-main)' }}>
                  {data?.totalOutStockCount || 0}
                </p>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {startDate || endDate ? `Period: ${startDate || 'Start'} ➜ ${endDate || 'End'}` : 'All-time OutStock records'}
                </span>
              </div>
              <div className="stat-icon icon-rose" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </section>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
            {/* Equipment List Table */}
            <div className="table-container" style={{ margin: 0, display: 'flex', flexDirection: 'column', height: '550px' }}>
              <div className="table-header-row" style={{ padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
                <h3 style={{ fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
                  📦 Equipment Inventory Status
                </h3>
                {data?.equipmentList?.some(eq => eq.quantity <= 3) && (
                  <span className="badge badge-danger" style={{ animation: 'pulseGlow 2s infinite alternate', fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}>
                    ⚠️ Low Stock
                  </span>
                )}
              </div>
              <div className="table-responsive" style={{ flex: 1, overflow: 'auto', padding: '0 1rem 1rem 1rem', margin: 0, border: 'none', borderRadius: 0 }}>
                {data?.equipmentList && data.equipmentList.length > 0 ? (
                  <table className="data-table" style={{ width: '100%', minWidth: 'auto', borderCollapse: 'collapse' }}>
                    <thead style={{ position: 'sticky', top: 0, backgroundColor: 'var(--bg-card)', zIndex: 1 }}>
                      <tr>
                        <th style={{ width: '50px', textAlign: 'left', padding: '0.45rem 0.5rem' }}>S.No</th>
                        <th style={{ textAlign: 'left', padding: '0.45rem 0.5rem', width: '45%' }}>Equipment Name</th>
                        <th style={{ textAlign: 'left', padding: '0.45rem 0.5rem', width: '35%' }}>Model</th>
                        <th style={{ textAlign: 'left', padding: '0.45rem 0.5rem', width: '20%' }}>Quantity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.equipmentList.map((eq, idx) => {
                        const isLowStock = eq.quantity <= 3;
                        return (
                          <tr 
                            key={`${eq.equipmentName}-${eq.model}-${idx}`}
                            style={isLowStock ? { backgroundColor: 'rgba(239, 68, 68, 0.04)', borderLeft: '3px solid var(--danger)' } : {}}
                          >
                            <td style={{ padding: '0.45rem 0.5rem' }}>{idx + 1}</td>
                            <td style={{ fontWeight: 600, padding: '0.45rem 0.5rem' }}>{eq.equipmentName}</td>
                            <td style={{ padding: '0.45rem 0.5rem' }}>{eq.model || 'N/A'}</td>
                            <td style={{ padding: '0.45rem 0.5rem', ...(isLowStock ? { color: 'var(--danger)', fontWeight: 'bold' } : {}) }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                {isLowStock && (
                                  <span 
                                    style={{ display: 'inline-flex', cursor: 'help' }} 
                                    title="Low Stock Alert"
                                  >
                                    ⚠️
                                  </span>
                                )}
                                <span>{eq.quantity}</span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', minHeight: '150px' }}>
                    <span style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📦</span>
                    <h4 style={{ margin: '0 0 0.25rem 0', color: 'var(--text-main)', fontSize: '0.95rem', fontWeight: 600 }}>No Equipment Records Found</h4>
                    <p style={{ margin: 0, fontSize: '0.75rem' }}>There are currently no items registered in the inventory.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Activity Logs Table */}
            <div className="table-container" style={{ margin: 0, display: 'flex', flexDirection: 'column', height: '550px' }}>
              <div className="table-header-row" style={{ padding: '0.75rem 1rem', flexShrink: 0 }}>
                <h3 style={{ fontSize: '0.9rem', margin: 0 }}>Recent Activity Logs</h3>
              </div>
              <div className="table-responsive" style={{ flex: 1, overflow: 'auto', padding: '0 1rem 1rem 1rem', margin: 0, border: 'none', borderRadius: 0 }}>
                <table className="data-table" style={{ width: '100%', minWidth: 'auto', borderCollapse: 'collapse' }}>
                  <thead style={{ position: 'sticky', top: 0, backgroundColor: 'var(--bg-card)', zIndex: 1 }}>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '0.45rem 0.5rem', width: '25%' }}>Date</th>
                      <th style={{ textAlign: 'left', padding: '0.45rem 0.5rem', width: '30%' }}>Invoice Number</th>
                      <th style={{ textAlign: 'left', padding: '0.45rem 0.5rem', width: '20%' }}>Type</th>
                      <th style={{ textAlign: 'left', padding: '0.45rem 0.5rem', width: '25%' }}>Creator Name</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.recentTransactions && data.recentTransactions.length > 0 ? (
                      data.recentTransactions.map((tx, idx) => (
                        <tr key={`${tx.type}-${tx.id}-${idx}`}>
                          <td style={{ padding: '0.45rem 0.5rem' }}>{formatTxDateTime(tx.createdAt, tx.date)}</td>
                          <td style={{ fontWeight: 600, padding: '0.45rem 0.5rem' }}>{tx.invoiceNumber || 'N/A'}</td>
                          <td style={{ padding: '0.45rem 0.5rem' }}>
                            <span className={`badge ${tx.type === 'IN' ? 'badge-success' : 'badge-danger'}`} style={{ padding: '0.15rem 0.4rem', fontSize: '0.7rem' }}>
                              {tx.type === 'IN' ? 'RECEIVE' : 'DISPATCH'}
                            </span>
                          </td>
                          <td style={{ padding: '0.45rem 0.5rem' }}>{tx.receiverName || 'System'}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1rem 0', fontSize: '0.8rem' }}>No recent warehouse activity records.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
      </>
      )}
    </div>
  );
};

export default Dashboard;
