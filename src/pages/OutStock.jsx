import React, { useState, useEffect } from 'react';
import api, { API_BASE_URL } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CameraCapture from '../components/CameraCapture';
import PhotoGallery from '../components/PhotoGallery';
import EquipmentEntry from '../components/EquipmentEntry';

const OutStock = () => {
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
  const [sortBy, setSortBy] = useState(() => localStorage.getItem('outStockSortBy') || 'date');
  const [direction, setDirection] = useState(() => localStorage.getItem('outStockDirection') || 'desc');

  useEffect(() => {
    localStorage.setItem('outStockSortBy', sortBy);
  }, [sortBy]);

  useEffect(() => {
    localStorage.setItem('outStockDirection', direction);
  }, [direction]);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add', 'edit', 'view'
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [modalError, setModalError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    fromLocation: '',
    toLocation: '',
    receiverName: '',
    deliveryType: 'Transport',
    comments: '',
    equipmentImagePath: '',
    date: new Date().toISOString().substring(0, 10),
    invoiceNumber: '',
    purpose: '',
    dispatchedBy: '',
    destination: '',
    remarks: '',
    equipmentDetails: [
      { serialNumber: '', equipmentName: '', model: '', quantity: 1 }
    ],
    photos: [] // Array of captured photos
  });

  const [availableStock, setAvailableStock] = useState([]);

  const fetchAvailableStock = async () => {
    try {
      const response = await api.get('/api/dashboard/available-stock');
      setAvailableStock(response.data);
    } catch (err) {
      console.error('Failed to fetch available stock', err);
    }
  };

  // Lightbox State
  const [lightboxImage, setLightboxImage] = useState(null);

  // Camera Capture State
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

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
      const response = await api.get('/api/out-stock', {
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
      setError('Could not fetch dispatch records.');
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

  const fetchTodayCount = async () => {
    try {
      const response = await api.get('/api/out-stock/stats/today-count');
      setTodayStats(response.data || { todayCount: 0 });
    } catch (err) {
      console.error('Failed to fetch today count', err);
    }
  };

  useEffect(() => {
    fetchRecords(search, page, startDate, endDate, sortBy, direction);
    fetchTodayCount();
  }, [page, size, sortBy, direction]);

  useEffect(() => {
    // Detect if user is on mobile device
    const isMobile = /iPhone|iPad|iPod|Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    setIsMobileDevice(isMobile);
  }, []);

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

  const downloadPdf = async (id, invoiceNumber) => {
    try {
      const response = await api.get(`/api/out-stock/${id}/pdf`, {
        responseType: 'blob'
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `dispatch_${invoiceNumber || id}.pdf`;
      link.click();
      window.URL.revokeObjectURL(link.href);
    } catch (err) {
      console.error(err);
      alert('Failed to download PDF.');
    }
  };

  const openAddModal = async () => {
    setModalMode('add');
    let nextInvoice = '';
    try {
      const response = await api.get('/api/out-stock/next-invoice');
      nextInvoice = response.data.invoiceNumber;
    } catch (err) {
      console.error('Failed to fetch next invoice number', err);
    }
    await fetchAvailableStock();
    setFormData({
      fromLocation: 'Warehouse Main',
      toLocation: '',
      receiverName: '',
      deliveryType: 'Transport',
      comments: '',
      equipmentImagePath: '',
      date: new Date().toISOString().substring(0, 10),
      invoiceNumber: nextInvoice,
      purpose: '',
      dispatchedBy: '',
      destination: '',
      remarks: '',
      destinationLocation: '',
      transportMode: '',
      vehicleNumber: '',
      driverName: '',
      driverNumber: '',
      equipmentDetails: [
        { serialNumber: '', serialNumbers: [''], equipmentName: '', model: '', quantity: 1, type: '', otherTypeComment: '' }
      ],
      photos: []
    });
    setValidationErrors({});
    setModalError('');
    setShowCameraModal(false);
    setIsMaximized(false);
    setShowModal(true);
  };

  const openViewModal = async (record) => {
    setModalMode('view');
    setSelectedRecord(record);
    await fetchAvailableStock();
    
    let details = [];
    if (record.equipmentDetails && Array.isArray(record.equipmentDetails) && record.equipmentDetails.length > 0) {
      details = record.equipmentDetails;
    } else {
      // Fallback for legacy records
      details = [{
        serialNumber: record.serialNumber || '',
        equipmentName: record.equipmentName || '',
        model: record.model || '',
        quantity: record.count || 1,
        type: '',
        otherTypeComment: ''
      }];
    }
    
    setFormData({
      fromLocation: record.fromLocation || '',
      toLocation: record.toLocation || '',
      receiverName: record.receiverName || '',
      deliveryType: record.deliveryType || 'Transport',
      comments: record.comments || '',
      equipmentImagePath: record.equipmentImagePath || '',
      date: record.date,
      invoiceNumber: record.invoiceNumber || '',
      purpose: record.purpose || '',
      dispatchedBy: record.dispatchedBy || '',
      destination: record.destination || '',
      remarks: record.remarks || '',
      destinationLocation: record.destinationLocation || '',
      transportMode: record.transportMode || '',
      vehicleNumber: record.vehicleNumber || '',
      driverName: record.driverName || '',
      driverNumber: record.driverNumber || '',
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
          quantity: d.quantity || d.qty || 1,
          type: d.type || '',
          otherTypeComment: d.otherTypeComment || ''
        };
      }),
      photos: record.photos || []
    });
    setIsMaximized(false);
    setShowModal(true);
  };

  const openEditModal = async (record) => {
    if (!isAdmin() && record.createdBy !== user?.username) {
      alert("You do not have permission to edit this record.");
      return;
    }
    setModalMode('edit');
    setSelectedRecord(record);
    await fetchAvailableStock();
    
    let details = [];
    if (record.equipmentDetails && Array.isArray(record.equipmentDetails) && record.equipmentDetails.length > 0) {
      details = record.equipmentDetails;
    } else {
      // Fallback for legacy records
      details = [{
        serialNumber: record.serialNumber || '',
        equipmentName: record.equipmentName || '',
        model: record.model || '',
        quantity: record.count || 1,
        type: '',
        otherTypeComment: ''
      }];
    }
    
    setFormData({
      fromLocation: record.fromLocation || '',
      toLocation: record.toLocation || '',
      receiverName: record.receiverName || '',
      deliveryType: record.deliveryType || 'Transport',
      comments: record.comments || '',
      equipmentImagePath: record.equipmentImagePath || '',
      date: record.date,
      invoiceNumber: record.invoiceNumber || '',
      purpose: record.purpose || '',
      dispatchedBy: record.dispatchedBy || '',
      destination: record.destination || '',
      remarks: record.remarks || '',
      destinationLocation: record.destinationLocation || '',
      transportMode: record.transportMode || '',
      vehicleNumber: record.vehicleNumber || '',
      driverName: record.driverName || '',
      driverNumber: record.driverNumber || '',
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
          quantity: d.quantity || d.qty || 1,
          type: d.type || '',
          otherTypeComment: d.otherTypeComment || ''
        };
      }),
      photos: record.photos || []
    });
    setValidationErrors({});
    setModalError('');
    setIsMaximized(false);
    setShowModal(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('image', file);

    setUploading(true);
    try {
      const response = await api.post('/api/out-stock/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData(prev => ({ ...prev, equipmentImagePath: response.data.filePath }));
    } catch (err) {
      console.error(err);
      alert('Failed to upload image. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  // Photo Capture Handlers
  const handlePhotoCapture = (blob) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const photoObj = {
        blob: blob,
        preview: reader.result,
        timestamp: Date.now()
      };
      setFormData(prev => ({
        ...prev,
        photos: [...prev.photos, photoObj].slice(-5) // Keep max 5 photos
      }));
      setShowCameraModal(false);
    };
    reader.readAsDataURL(blob);
  };

  const handleRemovePhoto = (index) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }));
  };

  const handleSelectFromGallery = async (e) => {
    const file = e.target.files[0];
    if (!file || formData.photos.length >= 5) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const photoObj = {
        blob: file,
        preview: reader.result,
        timestamp: Date.now()
      };
      setFormData(prev => ({
        ...prev,
        photos: [...prev.photos, photoObj].slice(-5)
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationErrors({});
    setModalError('');

    const errors = {};

    // Validate date
    if (!formData.date) {
      errors['out-stock-date'] = 'Date is required.';
    }

    // Validate purpose
    if (!formData.purpose || formData.purpose.trim() === '') {
      errors['out-stock-purpose'] = 'Purpose is required.';
    }

    if (formData.deliveryType === 'Transport') {
      if (!formData.vehicleNumber || formData.vehicleNumber.trim() === '') {
        errors['out-stock-vehicleNumber'] = 'Vehicle Number is required when Delivery Type is Transport.';
      }
      if (!formData.driverName || formData.driverName.trim() === '') {
        errors['out-stock-driverName'] = 'Driver Name is required when Delivery Type is Transport.';
      }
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
        if (item.type === 'Other' && (!item.otherTypeComment || item.otherTypeComment.trim() === '')) {
          errors[`eq-row-${index}-otherTypeComment`] = `Row ${index + 1}: Comment is required when Type is Other.`;
        }
      });
    }

    // Validate duplicate serial numbers in the entire form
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

    // Validate existence and quantity based on serialNumbers
    if (formData.equipmentDetails && formData.equipmentDetails.length > 0) {
      formData.equipmentDetails.forEach((item, i) => {
        const sns = item.serialNumbers || [];
        const quantity = item.quantity || 1;
        
        if (quantity !== sns.length) {
          errors[`eq-row-${i}-quantity`] = `Row ${i + 1}: Quantity (${quantity}) must match the number of serial numbers (${sns.length}).`;
        }

        for (let snIdx = 0; snIdx < quantity; snIdx++) {
          const sn = sns[snIdx];
          if (!sn || sn.trim() === '') continue;

          const trimmedSn = sn.trim();
          const match = availableStock.find(
            s => s.serialNumber?.trim()?.toLowerCase() === trimmedSn.toLowerCase()
          );

          if (!match) {
            errors[`eq-row-${i}-serialNumber-${snIdx}`] = `Row ${i + 1}, Serial #${snIdx + 1}: Serial Number '${trimmedSn}' does not exist in stock.`;
            continue;
          }

          if (match.equipmentName !== item.equipmentName || (match.model && item.model && match.model !== item.model)) {
            errors[`eq-row-${i}-serialNumber-${snIdx}`] = `Row ${i + 1}, Serial #${snIdx + 1}: Serial Number '${trimmedSn}' does not match the selected Equipment Name (${item.equipmentName}) and Model (${item.model}).`;
          }

          // If editing, add back the previously dispatched quantity of this serial number to availableStock check
          let existingQty = 0;
          if (modalMode === 'edit' && selectedRecord && selectedRecord.equipmentDetails) {
            const oldHasSn = selectedRecord.equipmentDetails.some(oldDetail => {
              const oldSns = oldDetail.serialNumbers ? 
                oldDetail.serialNumbers.map(s => typeof s === 'object' ? s.serialNumber : s) : 
                [oldDetail.serialNumber];
              return oldSns.some(osn => osn?.trim()?.toLowerCase() === trimmedSn.toLowerCase());
            });
            if (oldHasSn) {
              existingQty = 1;
            }
          }

          const stockQty = (match.quantity || 0) + existingQty;
          if (stockQty === 0) {
            errors[`eq-row-${i}-serialNumber-${snIdx}`] = `Row ${i + 1}, Serial #${snIdx + 1}: Equipment for Serial Number '${trimmedSn}' is out of stock.`;
          } else if (1 > stockQty) {
            errors[`eq-row-${i}-serialNumber-${snIdx}`] = `Row ${i + 1}, Serial #${snIdx + 1}: Serial Number '${trimmedSn}' is out of stock.`;
          }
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
        fromLocation: formData.fromLocation,
        toLocation: formData.toLocation,
        invoiceNumber: formData.invoiceNumber,
        receiverName: formData.receiverName,
        deliveryType: formData.deliveryType,
        comments: formData.comments,
        equipmentImagePath: formData.equipmentImagePath,
        purpose: formData.purpose,
        dispatchedBy: formData.dispatchedBy,
        destination: formData.destination,
        remarks: formData.remarks,
        destinationLocation: formData.destinationLocation,
        transportMode: formData.transportMode,
        vehicleNumber: formData.deliveryType === 'Transport' ? formData.vehicleNumber : '',
        driverName: formData.deliveryType === 'Transport' ? formData.driverName : '',
        driverNumber: formData.deliveryType === 'Transport' ? formData.driverNumber : '',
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
            quantity: qty,
            type: item.type,
            otherTypeComment: item.otherTypeComment
          };
        })
      };

      if (modalMode === 'edit') {
        await api.put(`/api/out-stock/${selectedRecord.id}`, submitData);
      } else {
        await api.post('/api/out-stock', submitData);
      }
      setShowModal(false);
      fetchRecords(search, page, startDate, endDate);
      fetchTodayCount();
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'object' && !err.response.data.message) {
          // Binding validations
          const mapped = {};
          Object.keys(err.response.data).forEach(key => {
            mapped[`out-stock-${key}`] = err.response.data[key];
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

  const handleDeleteClick = async (record) => {
    if (!isAdmin() && record.createdBy !== user?.username) {
      alert("You do not have permission to delete this record.");
      return;
    }
    if (window.confirm("Are you sure you want to delete this Out-Stock record? The dispatched equipment quantities will be returned back to the stock catalog.")) {
      try {
        await api.delete(`/api/out-stock/${record.id}`);
        fetchRecords(search, page, startDate, endDate);
        fetchTodayCount();
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || 'Failed to delete the record.');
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

      const response = await api.get('/api/out-stock/export/excel', {
        params,
        responseType: 'blob'
      });
      const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `out_stock_records.xlsx`;
      link.click();
      window.URL.revokeObjectURL(link.href);
    } catch (err) {
      console.error(err);
      alert('Failed to export Excel.');
    }
  };

  return (
    <div>
      <style dangerouslySetInnerHTML={{__html: `
        .btn-pdf-green {
          background-color: #22C55E !important;
          color: white !important;
          border: none !important;
          transition: background-color 0.2s ease !important;
        }
        .btn-pdf-green:hover {
          background-color: #15803D !important;
        }
      `}} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 className="title-gradient" style={{ fontSize: '1.5rem' }}>Out-Stock Records</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Log and track stock absorbers dispatched from warehouse stock.</p>
        </div>
        {(isAdmin() || isViewer()) && (
          <button onClick={openAddModal} className="btn btn-success" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>Add OutStock Dispatch</span>
          </button>
        )}
      </div>

      {/* Redesigned Dispatch Stats Cards Grid */}
      <section className="stats-grid" style={{ marginBottom: '1.25rem', display: 'grid', gridTemplateColumns: isAdmin() ? 'repeat(auto-fit, minmax(200px, 1fr))' : '1fr', gap: '1rem' }}>
        <div className="stat-card" style={{ borderLeft: '4px solid var(--success)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.85rem 1rem', borderRadius: '8px', background: 'var(--bg-card)', boxShadow: 'var(--shadow-md)' }}>
          <div className="stat-info" style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Today's Dispatch Count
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
              Download Dispatch Excel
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

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Search / Filters Bar */}
      <div className="table-container" style={{ marginBottom: '1rem' }}>
        <div className="table-header-row" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', width: '100%' }}>
            <form onSubmit={handleSearchSubmit} className="table-search search-bar-responsive" style={{ display: 'flex', gap: '0.4rem', width: '100%' }}>
              <input
                type="text"
                placeholder="Search by invoice, receiver, purpose..."
                className="form-control"
                style={{ minWidth: '200px', width: 'auto', flexGrow: 1, padding: '0.35rem 0.75rem', fontSize: '0.825rem' }}
                value={search}
                onChange={handleSearchChange}
              />
              <button type="submit" className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Search</button>
            </form>
          </div>
        </div>

        {/* Data Table */}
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
                <th>Purpose</th>
                <th>Receiver</th>
                <th>Created By</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>Loading table data...</td>
                </tr>
              ) : records.length > 0 ? (
                records.map((row, index) => (
                  <tr key={row.id}>
                    <td>{page * size + index + 1}</td>
                    <td>{row.date}</td>
                    <td>{row.invoiceNumber || 'N/A'}</td>
                    <td>{row.purpose || 'N/A'}</td>
                    <td>{row.receiverName || 'N/A'}</td>
                    <td>{row.createdBy || 'N/A'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <button onClick={() => openViewModal(row)} className="btn btn-secondary" style={{ padding: '0.3rem 0.5rem', fontSize: '0.75rem' }}>
                          View
                        </button>
                        {(isAdmin() || row.createdBy === user?.username) && (
                          <>
                            <button onClick={() => openEditModal(row)} className="btn btn-primary" style={{ padding: '0.3rem 0.5rem', fontSize: '0.75rem' }}>
                              Edit
                            </button>
                            <button onClick={() => handleDeleteClick(row)} className="btn btn-danger" style={{ padding: '0.3rem 0.5rem', fontSize: '0.75rem' }}>
                              Delete
                            </button>
                          </>
                        )}
                        <button 
                          onClick={() => downloadPdf(row.id, row.invoiceNumber)} 
                          className="btn btn-pdf-green" 
                          style={{ padding: '0.3rem 0.5rem', fontSize: '0.75rem' }}
                        >
                          PDF
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>No dispatch records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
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

      {/* Add/Edit/View Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className={`modal-content ${isMaximized ? 'modal-maximized' : 'modal-normal'}`}>
            <div className="modal-header modal-header-sticky">
              <h3>
                {modalMode === 'add' && '📤 Create OutStock Dispatch'}
                {modalMode === 'edit' && `✏️ Edit Dispatch Record #${selectedRecord?.id}`}
                {modalMode === 'view' && `👁️ Viewing Dispatch Details #${selectedRecord?.id}`}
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
                  ×
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="modal-body-scrollable">
                {modalError && (
                  <div className="sticky-error-banner">
                    <div className="sticky-error-banner-header">
                      <div className="sticky-error-banner-title">
                        <span>⚠️ Validation Errors ({Object.keys(validationErrors).length || 1})</span>
                      </div>
                      <button type="button" className="sticky-error-banner-close" onClick={() => setModalError('')}>&times;</button>
                    </div>
                    <ul className="sticky-error-banner-list">
                      {Object.keys(validationErrors).length > 0 ? (
                        Object.entries(validationErrors).map(([key, msg]) => (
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
                        ))
                      ) : (
                        <li className="sticky-error-banner-item">
                          <span>{modalError}</span>
                        </li>
                      )}
                    </ul>
                  </div>
                )}

                {/* Dispatch Level Fields */}
                <div className="form-grid-responsive" style={{ marginBottom: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Date *</label>
                    <input 
                      id="out-stock-date"
                      type="date" 
                      className={`form-control ${validationErrors['out-stock-date'] ? 'is-invalid' : ''}`}
                      required 
                      disabled={modalMode === 'view'}
                      value={formData.date}
                      onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                    />
                    {validationErrors['out-stock-date'] && <span style={{ color: 'red', fontSize: '0.75rem' }}>{validationErrors['out-stock-date']}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Invoice Number</label>
                    <input 
                      type="text" 
                      placeholder="Auto-generated" 
                      className="form-control" 
                      disabled={true}
                      value={formData.invoiceNumber}
                      onChange={(e) => setFormData(prev => ({ ...prev, invoiceNumber: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-grid-responsive" style={{ marginBottom: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Purpose *</label>
                    <input 
                      id="out-stock-purpose"
                      type="text" 
                      placeholder="e.g. Site Installation, Client Dispatch"
                      className={`form-control ${validationErrors['out-stock-purpose'] ? 'is-invalid' : ''}`}
                      required 
                      disabled={modalMode === 'view'}
                      value={formData.purpose}
                      onChange={(e) => setFormData(prev => ({ ...prev, purpose: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Dispatched By</label>
                    <input 
                      id="out-stock-dispatchedBy"
                      type="text" 
                      placeholder="Staff dispatching goods" 
                      className={`form-control ${validationErrors['out-stock-dispatchedBy'] ? 'is-invalid' : ''}`}
                      disabled={modalMode === 'view'}
                      value={formData.dispatchedBy}
                      onChange={(e) => setFormData(prev => ({ ...prev, dispatchedBy: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-grid-responsive" style={{ marginBottom: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Destination Location</label>
                    <input 
                      id="out-stock-destinationLocation"
                      type="text" 
                      placeholder="e.g. Shop A, Site B" 
                      className={`form-control ${validationErrors['out-stock-destinationLocation'] ? 'is-invalid' : ''}`}
                      disabled={modalMode === 'view'}
                      value={formData.destinationLocation}
                      onChange={(e) => setFormData(prev => ({ ...prev, destinationLocation: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Destination (Legacy)</label>
                    <input 
                      id="out-stock-destination"
                      type="text" 
                      placeholder="Legacy destination" 
                      className={`form-control ${validationErrors['out-stock-destination'] ? 'is-invalid' : ''}`}
                      disabled={modalMode === 'view'}
                      value={formData.destination}
                      onChange={(e) => setFormData(prev => ({ ...prev, destination: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-grid-responsive" style={{ marginBottom: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Receiver Name</label>
                    <input 
                      id="out-stock-receiverName"
                      type="text" 
                      placeholder="Receiver signature name" 
                      className={`form-control ${validationErrors['out-stock-receiverName'] ? 'is-invalid' : ''}`}
                      disabled={modalMode === 'view'}
                      value={formData.receiverName}
                      onChange={(e) => setFormData(prev => ({ ...prev, receiverName: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">From Location</label>
                    <input 
                      id="out-stock-fromLocation"
                      type="text" 
                      className={`form-control ${validationErrors['out-stock-fromLocation'] ? 'is-invalid' : ''}`}
                      disabled={modalMode === 'view'}
                      value={formData.fromLocation}
                      onChange={(e) => setFormData(prev => ({ ...prev, fromLocation: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-grid-responsive" style={{ marginBottom: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Delivery Type *</label>
                    <select 
                      id="out-stock-deliveryType"
                      className={`form-control ${validationErrors['out-stock-deliveryType'] ? 'is-invalid' : ''}`}
                      disabled={modalMode === 'view'}
                      value={formData.deliveryType}
                      onChange={(e) => setFormData(prev => ({ ...prev, deliveryType: e.target.value }))}
                      required
                    >
                      <option value="Transport">Transport</option>
                      <option value="Courier">Courier</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Transport Mode</label>
                    <input 
                      id="out-stock-transportMode"
                      type="text" 
                      placeholder="e.g. Truck, Courier" 
                      className={`form-control ${validationErrors['out-stock-transportMode'] ? 'is-invalid' : ''}`}
                      disabled={modalMode === 'view'}
                      value={formData.transportMode}
                      onChange={(e) => setFormData(prev => ({ ...prev, transportMode: e.target.value }))}
                    />
                  </div>
                </div>

                {formData.deliveryType === 'Transport' && (
                  <div className="form-grid-responsive" style={{ marginBottom: '0.75rem' }}>
                    <div className="form-group">
                      <label className="form-label">Vehicle Number *</label>
                      <input 
                        id="out-stock-vehicleNumber"
                        type="text" 
                        placeholder="e.g. DL-1AB-1234" 
                        className={`form-control ${validationErrors['out-stock-vehicleNumber'] ? 'is-invalid' : ''}`}
                        required={modalMode !== 'view'}
                        disabled={modalMode === 'view'}
                        value={formData.vehicleNumber}
                        onChange={(e) => setFormData(prev => ({ ...prev, vehicleNumber: e.target.value }))}
                      />
                      {validationErrors['out-stock-vehicleNumber'] && <span style={{ color: 'red', fontSize: '0.75rem' }}>{validationErrors['out-stock-vehicleNumber']}</span>}
                    </div>

                    <div className="form-group">
                      <label className="form-label">Driver Name *</label>
                      <input 
                        id="out-stock-driverName"
                        type="text" 
                        placeholder="Driver Name" 
                        className={`form-control ${validationErrors['out-stock-driverName'] ? 'is-invalid' : ''}`}
                        required={modalMode !== 'view'}
                        disabled={modalMode === 'view'}
                        value={formData.driverName}
                        onChange={(e) => setFormData(prev => ({ ...prev, driverName: e.target.value }))}
                      />
                      {validationErrors['out-stock-driverName'] && <span style={{ color: 'red', fontSize: '0.75rem' }}>{validationErrors['out-stock-driverName']}</span>}
                    </div>
                  </div>
                )}

                <div className="form-grid-responsive" style={{ marginBottom: '0.75rem' }}>
                  {formData.deliveryType === 'Transport' && (
                    <div className="form-group">
                      <label className="form-label">Driver Number</label>
                      <input 
                        id="out-stock-driverNumber"
                        type="text" 
                        placeholder="Driver Contact Number" 
                        className={`form-control ${validationErrors['out-stock-driverNumber'] ? 'is-invalid' : ''}`}
                        disabled={modalMode === 'view'}
                        value={formData.driverNumber}
                        onChange={(e) => setFormData(prev => ({ ...prev, driverNumber: e.target.value }))}
                      />
                    </div>
                  )}

                  <div className="form-group" style={{ gridColumn: formData.deliveryType === 'Transport' ? 'auto' : 'span 2' }}>
                    <label className="form-label">To Location (Legacy)</label>
                    <input 
                      id="out-stock-toLocation"
                      type="text" 
                      placeholder="Legacy to-location" 
                      className={`form-control ${validationErrors['out-stock-toLocation'] ? 'is-invalid' : ''}`}
                      disabled={modalMode === 'view'}
                      value={formData.toLocation}
                      onChange={(e) => setFormData(prev => ({ ...prev, toLocation: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-grid-responsive" style={{ marginBottom: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Remarks</label>
                    <textarea 
                      id="out-stock-remarks"
                      placeholder="Enter dispatch remarks..." 
                      className={`form-control ${validationErrors['out-stock-remarks'] ? 'is-invalid' : ''}`}
                      style={{ minHeight: '38px', resize: 'vertical' }}
                      disabled={modalMode === 'view'}
                      value={formData.remarks}
                      onChange={(e) => setFormData(prev => ({ ...prev, remarks: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Comments (Legacy)</label>
                    <textarea 
                      id="out-stock-comments"
                      placeholder="Enter legacy comments..." 
                      className={`form-control ${validationErrors['out-stock-comments'] ? 'is-invalid' : ''}`}
                      style={{ minHeight: '38px', resize: 'vertical' }}
                      disabled={modalMode === 'view'}
                      value={formData.comments}
                      onChange={(e) => setFormData(prev => ({ ...prev, comments: e.target.value }))}
                    />
                  </div>
                </div>

                {/* Reusable Equipment Entry Component */}
                <EquipmentEntry
                  items={formData.equipmentDetails}
                  onChange={(details) => setFormData(prev => ({ ...prev, equipmentDetails: details }))}
                  disabled={modalMode === 'view'}
                  isDispatch={true}
                  availableStock={availableStock}
                  validationErrors={validationErrors}
                />

                {/* Photo Capture Section */}
                {modalMode !== 'view' ? (
                  <div style={{ marginBottom: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                    <h4 style={{ marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>📸 Dispatch Photos</h4>
                    
                    <div className="photo-actions-container">
                      <button
                        type="button"
                        onClick={() => setShowCameraModal(true)}
                        className="photo-action-btn photo-btn-primary"
                        disabled={formData.photos.length >= 5}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                          <circle cx="12" cy="13" r="4"></circle>
                        </svg>
                        <span>Take Photo</span>
                      </button>

                      <label className="photo-action-label" style={{ position: 'relative' }}>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleSelectFromGallery}
                          disabled={formData.photos.length >= 5}
                          style={{ display: 'none' }}
                        />
                        <div
                          className={`photo-action-btn photo-btn-secondary ${formData.photos.length >= 5 ? 'disabled' : ''}`}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                            <circle cx="8.5" cy="8.5" r="1.5"></circle>
                            <polyline points="21 15 16 10 5 21"></polyline>
                          </svg>
                          <span>Select From Gallery</span>
                        </div>
                      </label>
                    </div>

                    {formData.photos.length >= 5 && (
                      <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>
                        Maximum 5 photos reached
                      </div>
                    )}

                    <PhotoGallery 
                      photos={formData.photos}
                      onRemove={handleRemovePhoto}
                      maxPhotos={5}
                    />
                  </div>
                ) : (
                  formData.photos && formData.photos.length > 0 && (
                    <div style={{ marginBottom: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                      <h4 style={{ marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>📸 Dispatch Photos</h4>
                      <PhotoGallery 
                        photos={formData.photos}
                        onRemove={() => {}}
                        maxPhotos={5}
                      />
                    </div>
                  )
                )}
              </div>

              <div className="modal-footer modal-footer-sticky">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
                  {modalMode === 'view' ? 'Close' : 'Cancel'}
                </button>
                {modalMode !== 'view' && (
                  <button type="submit" className="btn btn-success" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }} disabled={uploading || formData.photos.length > 5}>
                    {modalMode === 'add' ? '✓ Confirm Dispatch' : '✓ Save Changes'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Camera Capture Modal */}
      {showCameraModal && (
        <CameraCapture 
          onCapture={handlePhotoCapture}
          onClose={() => setShowCameraModal(false)}
          isMobile={isMobileDevice}
        />
      )}

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div className="modal-overlay" onClick={() => setLightboxImage(null)} style={{ cursor: 'zoom-out' }}>
          <img 
            src={lightboxImage} 
            alt="Enlarged view" 
            style={{ maxWidth: '90%', maxHeight: '90%', objectFit: 'contain', borderRadius: '12px', border: '2px solid var(--border-color)' }} 
          />
        </div>
      )}
    </div>
  );
};

export default OutStock;
