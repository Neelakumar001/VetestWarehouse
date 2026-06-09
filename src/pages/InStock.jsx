import React, { useState, useEffect } from 'react';
import api, { API_BASE_URL } from '../services/api';
import { useAuth } from '../context/AuthContext';
import EquipmentEntry from '../components/EquipmentEntry';

const InStock = () => {
  const { user, isAdmin, isViewer } = useAuth();
  
  // Table state
  const [records, setRecords] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [todayStats, setTodayStats] = useState({ todayCount: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState(() => localStorage.getItem('inStockSortBy') || 'date');
  const [direction, setDirection] = useState(() => localStorage.getItem('inStockDirection') || 'desc');

  useEffect(() => {
    localStorage.setItem('inStockSortBy', sortBy);
  }, [sortBy]);

  useEffect(() => {
    localStorage.setItem('inStockDirection', direction);
  }, [direction]);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add', 'edit', 'view'
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [isMaximized, setIsMaximized] = useState(false);
  const [modalError, setModalError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    date: new Date().toISOString().substring(0, 10),
    invoiceNumber: '',
    receiverName: '',
    category: 'NEW',
    equipmentFrom: '',
    fromLocation: '',
    deliveryType: 'Transport',
    supplierName: '',
    remarks: '',
    equipmentDetails: [
      { serialNumber: '', equipmentName: '', model: '', quantity: 1 }
    ]
  });

  const fetchTodayCount = async () => {
    try {
      const response = await api.get('/api/in-stock/stats/today-count');
      setTodayStats(response.data || { todayCount: 0 });
    } catch (err) {
      console.error('Failed to fetch today count', err);
    }
  };

  const fetchRecords = async (
    currentSearch = search,
    currentPage = page,
    currentStartDate = startDate,
    currentEndDate = endDate,
    currentSortBy = sortBy,
    currentDirection = direction
  ) => {
    setLoading(true);
    try {
      const response = await api.get('/api/in-stock', {
        params: {
          search: currentSearch,
          startDate: currentStartDate || null,
          endDate: currentEndDate || null,
          page: currentPage,
          size,
          sortBy: currentSortBy,
          direction: currentDirection
        }
      });
      setRecords(response.data.content);
      setTotalElements(response.data.totalElements);
      setTotalPages(response.data.totalPages);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Could not fetch stock records.');
    } finally {
      setLoading(false);
    }
  };

  const toggleDateSort = () => {
    if (sortBy === 'date') {
      setDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy('date');
      setDirection('desc');
    }
    setPage(0);
  };

  useEffect(() => {
    fetchRecords(search, page, startDate, endDate, sortBy, direction);
    fetchTodayCount();
  }, [page, size, sortBy, direction]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(0);
    fetchRecords(search, 0, startDate, endDate);
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearch(val);
    if (val.trim() === '') {
      setPage(0);
      fetchRecords('', 0, startDate, endDate);
    }
  };

  const handleStartDateChange = (e) => {
    const val = e.target.value;
    setStartDate(val);
    setPage(0);
    fetchRecords(search, 0, val, endDate);
  };

  const handleEndDateChange = (e) => {
    const val = e.target.value;
    setEndDate(val);
    setPage(0);
    fetchRecords(search, 0, startDate, val);
  };

  const clearDateFilters = () => {
    setStartDate('');
    setEndDate('');
    setPage(0);
    fetchRecords(search, 0, '', '');
  };

  const openAddModal = async () => {
    setModalMode('add');
    let nextInvoice = '';
    try {
      const response = await api.get('/api/in-stock/next-invoice');
      nextInvoice = response.data.invoiceNumber;
    } catch (err) {
      console.error('Failed to fetch next invoice number', err);
    }
    setFormData({
      date: new Date().toISOString().substring(0, 10),
      invoiceNumber: nextInvoice,
      receiverName: '',
      category: 'NEW',
      equipmentFrom: '',
      fromLocation: '',
      deliveryType: 'Transport',
      supplierName: '',
      remarks: '',
      equipmentDetails: [
        { serialNumber: '', serialNumbers: [''], equipmentName: '', model: '', quantity: 1 }
      ]
    });
    setValidationErrors({});
    setModalError('');
    setIsMaximized(false);
    setShowModal(true);
  };


  const openViewModal = (record) => {
    setModalMode('view');
    setSelectedRecord(record);

    let details = [];
    if (record.equipmentDetails && Array.isArray(record.equipmentDetails) && record.equipmentDetails.length > 0) {
      details = record.equipmentDetails;
    } else {
      // Fallback for legacy records
      details = [{
        serialNumber: record.serialNumber || '',
        equipmentName: record.equipmentName || '',
        model: record.model || '',
        quantity: record.count || 1
      }];
    }

    setFormData({
      date: record.date,
      invoiceNumber: record.invoiceNumber || '',
      receiverName: record.receiverName || '',
      category: record.category || 'NEW',
      equipmentFrom: record.equipmentFrom || '',
      fromLocation: record.fromLocation || '',
      deliveryType: record.deliveryType || 'Transport',
      supplierName: record.supplierName || '',
      remarks: record.remarks || '',
      equipmentDetails: details.map(d => {
        let sns = [];
        if (d.serialNumbers && d.serialNumbers.length > 0) {
          sns = d.serialNumbers.map(sn => typeof sn === 'object' && sn !== null ? sn.serialNumber : sn);
        } else if (d.serialNumber) {
          sns = [d.serialNumber];
        } else {
          sns = [''];
        }
        return {
          serialNumber: d.serialNumber || '',
          serialNumbers: sns,
          equipmentName: d.equipmentName || '',
          model: d.model || '',
          quantity: d.quantity || d.qty || 1
        };
      })
    });
    setIsMaximized(false);
    setShowModal(true);
  };
  
  const openEditModal = (record) => {
    if (!isAdmin() && record.createdBy !== user?.username) {
      alert("You do not have permission to edit this record.");
      return;
    }
    setModalMode('edit');
    setSelectedRecord(record);

    let details = [];
    if (record.equipmentDetails && Array.isArray(record.equipmentDetails) && record.equipmentDetails.length > 0) {
      details = record.equipmentDetails;
    } else {
      // Fallback for legacy records
      details = [{
        serialNumber: record.serialNumber || '',
        equipmentName: record.equipmentName || '',
        model: record.model || '',
        quantity: record.count || 1
      }];
    }

    setFormData({
      date: record.date,
      invoiceNumber: record.invoiceNumber || '',
      receiverName: record.receiverName || '',
      category: record.category || 'NEW',
      equipmentFrom: record.equipmentFrom || '',
      fromLocation: record.fromLocation || '',
      deliveryType: record.deliveryType || 'Transport',
      supplierName: record.supplierName || '',
      remarks: record.remarks || '',
      equipmentDetails: details.map(d => {
        let sns = [];
        if (d.serialNumbers && d.serialNumbers.length > 0) {
          sns = d.serialNumbers.map(sn => typeof sn === 'object' && sn !== null ? sn.serialNumber : sn);
        } else if (d.serialNumber) {
          sns = [d.serialNumber];
        } else {
          sns = [''];
        }
        return {
          serialNumber: d.serialNumber || '',
          serialNumbers: sns,
          equipmentName: d.equipmentName || '',
          model: d.model || '',
          quantity: d.quantity || d.qty || 1
        };
      })
    });
    setValidationErrors({});
    setModalError('');
    setIsMaximized(false);
    setShowModal(true);
  };

  const handleDeleteClick = async (record) => {
    if (!isAdmin() && record.createdBy !== user?.username) {
      alert("You do not have permission to delete this record.");
      return;
    }
    if (window.confirm("Are you sure you want to delete this In-Stock record?")) {
      try {
        await api.delete(`/api/in-stock/${record.id}`);
        fetchRecords(search, page, startDate, endDate);
        fetchTodayCount();
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || 'Failed to delete the record.');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationErrors({});
    setModalError('');
    setError('');

    const errors = {};
    if (!formData.date) {
      errors['in-stock-date'] = 'Date is required.';
    }
    if (!formData.equipmentFrom || formData.equipmentFrom.trim() === '') {
      errors['in-stock-equipmentFrom'] = 'Equipment From is required.';
    }
    if (!formData.fromLocation || formData.fromLocation.trim() === '') {
      errors['in-stock-fromLocation'] = 'From Location is required.';
    }
    if (!formData.deliveryType || formData.deliveryType.trim() === '') {
      errors['in-stock-deliveryType'] = 'Delivery Type is required.';
    }

    // Validate equipment items
    if (!formData.equipmentDetails || formData.equipmentDetails.length === 0) {
      errors['general-equipment'] = 'At least one equipment item is required.';
    } else {
      formData.equipmentDetails.forEach((item, index) => {
        const sns = item.serialNumbers || [];
        const quantity = item.quantity || 1;
        if (sns.length === 0 && (!item.serialNumber || item.serialNumber.trim() === '')) {
          errors[`eq-row-${index}-serialNumber-0`] = `Row ${index + 1}: Serial Number is required.`;
        } else {
          for (let snIdx = 0; snIdx < quantity; snIdx++) {
            const sn = sns[snIdx];
            if (!sn || sn.trim() === '') {
              errors[`eq-row-${index}-serialNumber-${snIdx}`] = `Row ${index + 1}, Serial #${snIdx + 1} is required.`;
            }
          }
        }
        if (!item.equipmentName || item.equipmentName.trim() === '') {
          errors[`eq-row-${index}-equipmentName`] = `Row ${index + 1}: Equipment Name is required.`;
        }
        if (!item.quantity || item.quantity <= 0) {
          errors[`eq-row-${index}-quantity`] = `Row ${index + 1}: Quantity must be greater than 0.`;
        }
      });
    }

    // Check duplicate serial numbers in the entire form
    if (formData.equipmentDetails && formData.equipmentDetails.length > 0) {
      const allSerials = [];
      formData.equipmentDetails.forEach((item, idx) => {
        const sns = item.serialNumbers || [];
        const quantity = item.quantity || 1;
        for (let snIdx = 0; snIdx < quantity; snIdx++) {
          const sn = sns[snIdx];
          if (sn && sn.trim() !== '') {
            allSerials.push({
              serial: sn.trim().toLowerCase(),
              rowIdx: idx,
              snIdx: snIdx,
              original: sn.trim()
            });
          }
        }
      });
      const seenSerials = {};
      allSerials.forEach(x => {
        if (seenSerials[x.serial] !== undefined) {
          const prev = seenSerials[x.serial];
          errors[`eq-row-${x.rowIdx}-serialNumber-${x.snIdx}`] = `Row ${x.rowIdx + 1}, Serial #${x.snIdx + 1}: Duplicate Serial Number '${x.original.toUpperCase()}' entered.`;
          errors[`eq-row-${prev.rowIdx}-serialNumber-${prev.snIdx}`] = `Row ${prev.rowIdx + 1}, Serial #${prev.snIdx + 1}: Duplicate Serial Number '${x.original.toUpperCase()}' entered.`;
        } else {
          seenSerials[x.serial] = x;
        }
      });
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setModalError(Object.values(errors).join('\n'));
      const firstKey = Object.keys(errors).filter(k => k !== 'general-equipment')[0] || 'general-equipment';
      setTimeout(() => {
        const el = document.getElementById(firstKey);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.focus();
        }
      }, 100);
      return;
    }

    try {
      // Prepare data for API
      const submitData = {
        date: formData.date,
        invoiceNumber: formData.invoiceNumber,
        receiverName: formData.receiverName,
        category: formData.category,
        equipmentFrom: formData.equipmentFrom,
        fromLocation: formData.fromLocation,
        deliveryType: formData.deliveryType,
        supplierName: formData.supplierName,
        remarks: formData.remarks,
        equipmentDetails: formData.equipmentDetails.map(item => {
          const sns = item.serialNumbers || [];
          const qty = item.quantity || 1;
          const finalSns = [];
          for (let snIdx = 0; snIdx < qty; snIdx++) {
            finalSns.push(sns[snIdx] ? sns[snIdx].trim() : '');
          }
          return {
            serialNumber: finalSns[0] || '',
            serialNumbers: finalSns,
            equipmentName: item.equipmentName,
            model: item.model,
            quantity: qty
          };
        })
      };

      if (modalMode === 'add') {
        await api.post('/api/in-stock', submitData);
      } else {
        await api.put(`/api/in-stock/${selectedRecord.id}`, submitData);
      }
      setShowModal(false);
      fetchRecords(search, page, startDate, endDate);
      fetchTodayCount();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'object' && !err.response.data.message) {
          // Binding errors
          const mapped = {};
          Object.keys(err.response.data).forEach(key => {
            mapped[`in-stock-${key}`] = err.response.data[key];
          });
          setValidationErrors(mapped);
          setModalError(Object.values(mapped).join('\n'));
          const firstKey = Object.keys(mapped)[0];
          if (firstKey) {
            setTimeout(() => {
              const el = document.getElementById(firstKey);
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                el.focus();
              }
            }, 100);
          }
        } else {
          setModalError(err.response.data.message || 'Operation failed.');
        }
      } else {
        setModalError('Server connection failed. Try again.');
      }
    }
  };


  const exportExcel = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      params.sortBy = sortBy;
      params.direction = direction;

      const response = await api.get('/api/in-stock/export/excel', {
        params,
        responseType: 'blob'
      });
      const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `in_stock_records.xlsx`;
      link.click();
      window.URL.revokeObjectURL(link.href);
    } catch (err) {
      console.error(err);
      alert('Failed to export Excel.');
    }
  };

  const downloadPdf = async (id, invoiceNumber) => {
    try {
      const response = await api.get(`/api/in-stock/${id}/pdf`, {
        responseType: 'blob'
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `receipt_${invoiceNumber || id}.pdf`;
      link.click();
      window.URL.revokeObjectURL(link.href);
    } catch (err) {
      console.error(err);
      alert('Failed to download PDF.');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 className="title-gradient" style={{ fontSize: '1.5rem' }}>In-Stock Records</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Log and track stock absorbers entering the warehouse inventory.</p>
        </div>
        {(isAdmin() || isViewer()) && (
          <button onClick={openAddModal} className="btn btn-success" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>Add Stock</span>
          </button>
        )}
      </div>

      {/* Redesigned Inbound Stats Cards Grid */}
      <section className="stats-grid" style={{ marginBottom: '1.25rem', display: 'grid', gridTemplateColumns: isAdmin() ? 'repeat(auto-fit, minmax(200px, 1fr))' : '1fr', gap: '1rem' }}>
        <div className="stat-card" style={{ borderLeft: '4px solid var(--success)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.85rem 1rem', borderRadius: '8px', background: 'var(--bg-card)', boxShadow: 'var(--shadow-md)' }}>
          <div className="stat-info" style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Today's Stock Count
            </span>
            <span style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: '1.1', margin: '0.15rem 0' }}>
              {todayStats.todayCount}
            </span>
          </div>
          <div className="stat-icon icon-emerald" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </div>
        </div>

        {isAdmin() && (
          <div className="stat-card" style={{ borderLeft: '4px solid var(--primary)', padding: '0.75rem 1rem', borderRadius: '8px', background: 'var(--bg-card)', boxShadow: 'var(--shadow-md)', display: 'flex', flexDirection: 'column', gap: '0.5rem', justifyContent: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Download Stock Excel
            </span>
            <div className="date-filter-responsive">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>From:</span>
                <input
                  type="date"
                  className="form-control"
                  style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', width: '120px', borderRadius: '6px' }}
                  value={startDate}
                  onChange={handleStartDateChange}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>To:</span>
                <input
                  type="date"
                  className="form-control"
                  style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', width: '120px', borderRadius: '6px' }}
                  value={endDate}
                  onChange={handleEndDateChange}
                />
              </div>
              <button 
                onClick={exportExcel} 
                className="btn btn-secondary" 
                style={{ 
                  padding: '0.35rem 0.75rem', 
                  fontSize: '0.8rem', 
                  borderRadius: '6px', 
                  alignSelf: 'flex-end', 
                  marginTop: 'auto',
                  height: '28px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.2rem'
                }}
              >
                📊 Download Excel
              </button>
              {(startDate || endDate) && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ 
                    padding: '0.35rem 0.6rem', 
                    fontSize: '0.8rem', 
                    borderRadius: '6px', 
                    alignSelf: 'flex-end', 
                    marginTop: 'auto',
                    height: '28px'
                  }}
                  onClick={clearDateFilters}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {error && <div className="alert alert-danger" style={{ whiteSpace: 'pre-line' }}>{error}</div>}

      {/* Search / Filters Bar */}
      <div className="table-container" style={{ marginBottom: '1rem' }}>
        <div className="table-header-row" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', width: '100%' }}>
            <form onSubmit={handleSearchSubmit} className="table-search search-bar-responsive" style={{ display: 'flex', gap: '0.4rem', width: '100%' }}>
              <input
                type="text"
                placeholder="Search by invoice, serial, supplier..."
                className="form-control"
                style={{ minWidth: '200px', width: 'auto', flexGrow: 1, padding: '0.35rem 0.75rem', fontSize: '0.825rem' }}
                value={search}
                onChange={handleSearchChange}
              />
              <button type="submit" className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Search</button>
            </form>
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th 
                  onClick={toggleDateSort} 
                  style={{ cursor: 'pointer', userSelect: 'none' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <span>Date</span>
                    <span style={{ color: sortBy === 'date' ? 'var(--primary)' : 'var(--text-muted)' }}>
                      {sortBy === 'date' ? (direction === 'asc' ? '↑' : '↓') : '↕'}
                    </span>
                  </div>
                </th>
                <th>Invoice Number</th>
                <th>Equipment From</th>
                <th>From Location</th>
                <th>Delivery Type</th>
                <th>Supplier Name</th>
                <th>Qty</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>Loading table data...</td>
                </tr>
              ) : records.length > 0 ? (
                records.map((row, index) => (
                  <tr key={row.id}>
                    <td>{page * size + index + 1}</td>
                    <td>{row.date}</td>
                    <td>{row.invoiceNumber || 'N/A'}</td>
                    <td>{row.equipmentFrom || 'N/A'}</td>
                    <td>{row.fromLocation || 'N/A'}</td>
                    <td>{row.deliveryType || 'N/A'}</td>
                    <td>{row.supplierName || 'N/A'}</td>
                    <td>
                      {row.equipmentDetails && row.equipmentDetails.length > 0 ? (
                        row.equipmentDetails.reduce((sum, eq) => sum + (eq.quantity || 0), 0)
                      ) : (
                        row.count || 0
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => openViewModal(row)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>
                          View
                        </button>
                        {(isAdmin() || row.createdBy === user?.username) && (
                          <>
                            <button onClick={() => openEditModal(row)} className="btn btn-primary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>
                              Edit
                            </button>
                            <button onClick={() => handleDeleteClick(row)} className="btn btn-danger" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>
                              Delete
                            </button>
                          </>
                        )}
                        <button onClick={() => downloadPdf(row.id, row.invoiceNumber)} className="btn btn-pdf-green" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>
                          PDF
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>No stock records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="pagination">
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Showing {records.length} of {totalElements} entries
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

      {/* CRUD Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className={`modal-content ${isMaximized ? 'modal-maximized' : 'modal-normal'}`}>
            <div className="modal-header modal-header-sticky">
              <h3>
                {modalMode === 'add' && 'Add Stock Record'}
                {modalMode === 'edit' && `Edit Record #${selectedRecord?.id}`}
                {modalMode === 'view' && `Viewing Record Details #${selectedRecord?.id}`}
              </h3>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {modalMode !== 'view' && (
                  <button 
                    onClick={() => setIsMaximized(!isMaximized)} 
                    className="btn btn-secondary" 
                    style={{ padding: '0.25rem 0.5rem', background: 'transparent', border: 'none', fontSize: '1.25rem' }}
                    title={isMaximized ? 'Minimize Modal' : 'Maximize Modal'}
                  >
                    {isMaximized ? '🗗' : '◻'}
                  </button>
                )}
                <button 
                  onClick={() => setShowModal(false)} 
                  className="btn btn-secondary" 
                  style={{ padding: '0.25rem 0.5rem', background: 'transparent', border: 'none', fontSize: '1.25rem' }}
                >
                  &times;
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="modal-body-scrollable">
                {modalError && (
                  <div className="sticky-error-banner">
                    <div className="sticky-error-banner-header">
                      <div className="sticky-error-banner-title">
                        <span>⚠️ Validation Errors ({Object.keys(validationErrors).length})</span>
                      </div>
                      <button type="button" className="sticky-error-banner-close" onClick={() => setModalError('')}>&times;</button>
                    </div>
                    <ul className="sticky-error-banner-list">
                      {Object.entries(validationErrors).map(([key, msg]) => (
                        <li key={key} className="sticky-error-banner-item">
                          <span>{msg}</span>
                          <button type="button" className="btn-go-to-error" onClick={() => {
                            const el = document.getElementById(key);
                            if (el) {
                              el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                              el.focus();
                            }
                          }}>
                            Go to Error
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="form-grid-responsive">
                  <div className="form-group">
                    <label className="form-label">Date *</label>
                    <input 
                      id="in-stock-date"
                      type="date" 
                      className={`form-control ${validationErrors['in-stock-date'] ? 'is-invalid' : ''}`}
                      required 
                      disabled={modalMode === 'view'}
                      value={formData.date}
                      onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                    />
                    {validationErrors['in-stock-date'] && <span style={{ color: 'red', fontSize: '0.75rem' }}>{validationErrors['in-stock-date']}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Invoice Number</label>
                    <input 
                      type="text" 
                      placeholder="Auto-generated" 
                      className="form-control" 
                      disabled={true}
                      value={formData.invoiceNumber}
                    />
                  </div>
                </div>

                <div className="form-grid-responsive">
                  <div className="form-group">
                    <label className="form-label">Equipment From *</label>
                    <input 
                      id="in-stock-equipmentFrom"
                      type="text" 
                      placeholder="e.g. Vendor Name, Dept"
                      className={`form-control ${validationErrors['in-stock-equipmentFrom'] ? 'is-invalid' : ''}`} 
                      required
                      disabled={modalMode === 'view'}
                      value={formData.equipmentFrom}
                      onChange={(e) => setFormData(prev => ({ ...prev, equipmentFrom: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">From Location *</label>
                    <input 
                      id="in-stock-fromLocation"
                      type="text" 
                      placeholder="e.g. Chennai Office, Dock A"
                      className={`form-control ${validationErrors['in-stock-fromLocation'] ? 'is-invalid' : ''}`} 
                      required
                      disabled={modalMode === 'view'}
                      value={formData.fromLocation}
                      onChange={(e) => setFormData(prev => ({ ...prev, fromLocation: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-grid-responsive">
                  <div className="form-group">
                    <label className="form-label">Delivery Type *</label>
                    <select
                      id="in-stock-deliveryType"
                      className={`form-control ${validationErrors['in-stock-deliveryType'] ? 'is-invalid' : ''}`}
                      required
                      disabled={modalMode === 'view'}
                      value={formData.deliveryType}
                      onChange={(e) => setFormData(prev => ({ ...prev, deliveryType: e.target.value }))}
                    >
                      <option value="Transport">Transport</option>
                      <option value="Courier">Courier</option>
                    </select>
                    {validationErrors['in-stock-deliveryType'] && <span style={{ color: 'red', fontSize: '0.75rem' }}>{validationErrors['in-stock-deliveryType']}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Supplier Name</label>
                    <input 
                      id="in-stock-supplierName"
                      type="text" 
                      placeholder="e.g. ABC Absorbers Ltd"
                      className={`form-control ${validationErrors['in-stock-supplierName'] ? 'is-invalid' : ''}`} 
                      disabled={modalMode === 'view'}
                      value={formData.supplierName}
                      onChange={(e) => setFormData(prev => ({ ...prev, supplierName: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-grid-responsive">
                  <div className="form-group">
                    <label className="form-label">Receiver Name</label>
                    <input 
                      id="in-stock-receiverName"
                      type="text" 
                      placeholder="Staff Name" 
                      className={`form-control ${validationErrors['in-stock-receiverName'] ? 'is-invalid' : ''}`} 
                      disabled={modalMode === 'view'}
                      value={formData.receiverName}
                      onChange={(e) => setFormData(prev => ({ ...prev, receiverName: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">Remarks</label>
                  <textarea 
                    id="in-stock-remarks"
                    placeholder="Enter transaction remarks..." 
                    className={`form-control ${validationErrors['in-stock-remarks'] ? 'is-invalid' : ''}`} 
                    style={{ minHeight: '60px', resize: 'vertical' }}
                    disabled={modalMode === 'view'}
                    value={formData.remarks}
                    onChange={(e) => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
                  />
                </div>

                {/* Reusable Equipment Entry Component */}
                <EquipmentEntry 
                  items={formData.equipmentDetails}
                  onChange={(details) => setFormData(prev => ({ ...prev, equipmentDetails: details }))}
                  disabled={modalMode === 'view'}
                  validationErrors={validationErrors}
                />

              </div>

              <div className="modal-footer modal-footer-sticky">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                  {modalMode === 'view' ? 'Close' : 'Cancel'}
                </button>
                {modalMode !== 'view' && (
                  <button type="submit" className="btn btn-success">
                    {modalMode === 'add' ? 'Create' : 'Save Changes'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InStock;
