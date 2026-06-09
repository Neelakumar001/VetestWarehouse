import React from 'react';

const EquipmentEntry = ({ items = [], onChange, disabled = false, isDispatch = false, availableStock = [], validationErrors = {} }) => {
  const getNormalizedSerials = (item) => {
    if (!item) return [];
    if (item.serialNumbers && item.serialNumbers.length > 0) {
      return item.serialNumbers.map(sn => {
        if (typeof sn === 'object' && sn !== null) {
          return sn.serialNumber || '';
        }
        return sn || '';
      });
    }
    return item.serialNumber ? [item.serialNumber] : [''];
  };

  const addRow = () => {
    const newItems = [...items, { serialNumber: '', serialNumbers: [''], equipmentName: '', model: '', quantity: 1, type: '', otherTypeComment: '' }];
    onChange(newItems);
  };

  const removeRow = (index) => {
    if (items.length === 1) {
      alert('At least one equipment item is required.');
      return;
    }
    const newItems = items.filter((_, i) => i !== index);
    onChange(newItems);
  };

  const updateRow = (index, field, value) => {
    const newItems = items.map((item, i) => {
      if (i === index) {
        const updated = { ...item, [field]: value };
        if (field === 'serialNumber') {
          const sns = getNormalizedSerials(item);
          sns[0] = value;
          updated.serialNumbers = sns;
        }
        return updated;
      }
      return item;
    });
    onChange(newItems);
  };

  const handleQuantityChange = (index, qtyVal) => {
    const qty = Math.max(1, parseInt(qtyVal) || 1);
    const newItems = items.map((item, i) => {
      if (i === index) {
        let sns = getNormalizedSerials(item);
        if (sns.length < qty) {
          while (sns.length < qty) {
            sns.push('');
          }
        } else if (sns.length > qty) {
          sns = sns.slice(0, qty);
        }
        return {
          ...item,
          quantity: qty,
          serialNumbers: sns,
          serialNumber: sns[0] || ''
        };
      }
      return item;
    });
    onChange(newItems);
  };

  const handleSerialNumberChange = (index, snIndex, val) => {
    const newItems = items.map((item, i) => {
      if (i === index) {
        const sns = getNormalizedSerials(item);
        const qty = item.quantity || 1;
        while (sns.length < qty) {
          sns.push('');
        }
        sns[snIndex] = val;
        return {
          ...item,
          serialNumbers: sns,
          serialNumber: sns[0] || ''
        };
      }
      return item;
    });
    onChange(newItems);
  };

  const handleEquipmentChange = (index, value) => {
    const newItems = items.map((item, i) => {
      if (i === index) {
        return {
          ...item,
          equipmentName: value,
          model: ''
        };
      }
      return item;
    });
    onChange(newItems);
  };

  const handleModelChange = (index, value) => {
    const newItems = items.map((item, i) => {
      if (i === index) {
        return {
          ...item,
          model: value
        };
      }
      return item;
    });
    onChange(newItems);
  };

  const allSerials = items.flatMap(it => getNormalizedSerials(it).map(s => s.trim().toLowerCase()).filter(Boolean));
  const hasDuplicateSerials = allSerials.some((val, i) => allSerials.indexOf(val) !== i);

  return (
    <div id="general-equipment" style={{ marginBottom: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
      <h4 style={{ marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>📦 Equipment Details</h4>
      
      {hasDuplicateSerials && (
        <div style={{
          backgroundColor: '#fef2f2',
          borderLeft: '4px solid #ef4444',
          padding: '0.5rem 1rem',
          borderRadius: '4px',
          marginBottom: '0.75rem',
          color: '#991b1b',
          fontSize: '0.8rem',
          fontWeight: '500'
        }}>
          ⚠️ Warning: Duplicate serial numbers detected in the list. Each serial number must be unique.
        </div>
      )}

      
      <div style={{ overflowX: 'auto', marginBottom: '0.75rem', maxHeight: '300px', overflowY: 'auto' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '0.8rem',
          backgroundColor: 'var(--bg-secondary)'
        }}>
          <thead style={{
            backgroundColor: 'var(--bg-tertiary)',
            position: 'sticky',
            top: 0,
            zIndex: 10
          }}>
            <tr>
              <th style={{ padding: '0.4rem 0.5rem', textAlign: 'center', borderBottom: '2px solid var(--border-color)', fontWeight: '600', width: '35px' }}>#</th>
              <th style={{ padding: '0.4rem 0.5rem', textAlign: 'left', borderBottom: '2px solid var(--border-color)', fontWeight: '600' }}>Serial Number *</th>
              <th style={{ padding: '0.4rem 0.5rem', textAlign: 'left', borderBottom: '2px solid var(--border-color)', fontWeight: '600' }}>Equipment Name *</th>
              <th style={{ padding: '0.4rem 0.5rem', textAlign: 'left', borderBottom: '2px solid var(--border-color)', fontWeight: '600' }}>Model</th>
              {isDispatch && <th style={{ padding: '0.4rem 0.5rem', textAlign: 'left', borderBottom: '2px solid var(--border-color)', fontWeight: '600', width: '140px' }}>Type *</th>}
              {isDispatch && !disabled && <th style={{ padding: '0.4rem 0.5rem', textAlign: 'center', borderBottom: '2px solid var(--border-color)', fontWeight: '600', width: '100px' }}>Available Stock</th>}
              <th style={{ padding: '0.4rem 0.5rem', textAlign: 'center', borderBottom: '2px solid var(--border-color)', fontWeight: '600', width: '80px' }}>Quantity *</th>
              <th style={{ padding: '0.4rem 0.5rem', textAlign: 'center', borderBottom: '2px solid var(--border-color)', fontWeight: '600', width: '50px' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => {
              // Calculate options for this row
              const availableEquipmentNames = Array.from(new Set(availableStock.map(s => s.equipmentName).filter(Boolean)));
              const eqOptions = [...availableEquipmentNames];
              if (item.equipmentName && !eqOptions.includes(item.equipmentName)) {
                eqOptions.push(item.equipmentName);
              }

              const filteredStockForEq = availableStock.filter(s => s.equipmentName === item.equipmentName);
              const availableModels = Array.from(new Set(filteredStockForEq.map(s => s.model).filter(Boolean)));
              const modelOptions = [...availableModels];
              if (item.model && !modelOptions.includes(item.model)) {
                modelOptions.push(item.model);
              }

              const match = availableStock.find(
                s => s.serialNumber?.trim()?.toLowerCase() === item.serialNumber?.trim()?.toLowerCase()
              );
              const stockQty = match ? match.quantity : 0;
              const isExceeded = !disabled && isDispatch && item.equipmentName && item.model && item.serialNumber && (item.quantity > stockQty);

              return (
                <tr key={index} style={{
                  borderBottom: '1px solid var(--border-color)',
                  backgroundColor: index % 2 === 0 ? 'transparent' : 'rgba(0, 0, 0, 0.02)',
                  transition: 'background-color 0.2s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(79, 70, 229, 0.05)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = index % 2 === 0 ? 'transparent' : 'rgba(0, 0, 0, 0.02)'}
                >
                  <td style={{ padding: '0.4rem 0.5rem', textAlign: 'center', fontWeight: '600', color: 'var(--text-muted)' }}>{index + 1}</td>
                  
                  <td style={{ padding: '0.4rem 0.5rem' }}>
                    {disabled ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                        {getNormalizedSerials(item).map((sn, snIdx) => (
                          <div key={snIdx} style={{ fontFamily: 'monospace', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                            {sn || 'N/A'}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        {Array.from({ length: item.quantity || 1 }).map((_, snIdx) => {
                          const sns = getNormalizedSerials(item);
                          const snValue = sns[snIdx] || '';
                          
                          const allSerialsInForm = items.flatMap(it => getNormalizedSerials(it));
                          const isDuplicate = snValue && allSerialsInForm.filter(s => s && s.trim().toLowerCase() === snValue.trim().toLowerCase()).length > 1;
                          
                          const hasError = isDuplicate || validationErrors[`eq-row-${index}-serialNumber-${snIdx}`] || validationErrors[`eq-row-${index}-serialNumber`];

                          return (
                            <input
                              key={snIdx}
                              id={`eq-row-${index}-serialNumber-${snIdx}`}
                              type="text"
                              placeholder={`Serial #${snIdx + 1}`}
                              className={`form-control ${hasError ? 'is-invalid' : ''}`}
                              style={{ 
                                padding: '0.3rem 0.5rem', 
                                fontSize: '0.8rem',
                                borderColor: isDuplicate ? '#ef4444' : '',
                                backgroundColor: isDuplicate ? '#fef2f2' : ''
                              }}
                              value={snValue}
                              onChange={(e) => handleSerialNumberChange(index, snIdx, e.target.value)}
                              required
                            />
                          );
                        })}
                      </div>
                    )}
                  </td>

                  <td style={{ padding: '0.4rem 0.5rem' }}>
                    {isDispatch ? (
                      <select
                        id={`eq-row-${index}-equipmentName`}
                        className={`form-control ${validationErrors[`eq-row-${index}-equipmentName`] ? 'is-invalid' : ''}`}
                        style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem' }}
                        disabled={disabled}
                        value={item.equipmentName || ''}
                        onChange={(e) => handleEquipmentChange(index, e.target.value)}
                        required
                      >
                        <option value="">Select Equipment</option>
                        {eqOptions.map(name => (
                          <option key={name} value={name}>{name}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={`eq-row-${index}-equipmentName`}
                        type="text"
                        placeholder="e.g. Gas Absorber"
                        className={`form-control ${validationErrors[`eq-row-${index}-equipmentName`] ? 'is-invalid' : ''}`}
                        style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem' }}
                        disabled={disabled}
                        value={item.equipmentName || ''}
                        onChange={(e) => updateRow(index, 'equipmentName', e.target.value)}
                        required
                      />
                    )}
                  </td>

                  <td style={{ padding: '0.4rem 0.5rem' }}>
                    {isDispatch ? (
                      <select
                        id={`eq-row-${index}-model`}
                        className={`form-control ${validationErrors[`eq-row-${index}-model`] ? 'is-invalid' : ''}`}
                        style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem' }}
                        disabled={disabled || !item.equipmentName}
                        value={item.model || ''}
                        onChange={(e) => handleModelChange(index, e.target.value)}
                      >
                        <option value="">Select Model</option>
                        {modelOptions.map(model => (
                          <option key={model} value={model}>{model}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={`eq-row-${index}-model`}
                        type="text"
                        placeholder="Model code"
                        className={`form-control ${validationErrors[`eq-row-${index}-model`] ? 'is-invalid' : ''}`}
                        style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem' }}
                        disabled={disabled}
                        value={item.model || ''}
                        onChange={(e) => updateRow(index, 'model', e.target.value)}
                      />
                    )}
                  </td>

                  {isDispatch && (
                    <td style={{ padding: '0.4rem 0.5rem', verticalAlign: 'top' }}>
                      {disabled ? (
                        <div>
                          <span style={{ fontWeight: 500 }}>{item.type || 'N/A'}</span>
                          {item.type === 'Other' && item.otherTypeComment && (
                            <div 
                              style={{ 
                                fontSize: '0.75rem', 
                                color: 'var(--text-muted)', 
                                marginTop: '0.15rem', 
                                whiteSpace: 'nowrap', 
                                overflow: 'hidden', 
                                textOverflow: 'ellipsis', 
                                maxWidth: '120px', 
                                cursor: 'help' 
                              }} 
                              title={item.otherTypeComment}
                            >
                              Comment: {item.otherTypeComment}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <select
                            id={`eq-row-${index}-type`}
                            className={`form-control ${validationErrors[`eq-row-${index}-type`] ? 'is-invalid' : ''}`}
                            style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem' }}
                            value={item.type || ''}
                            onChange={(e) => updateRow(index, 'type', e.target.value)}
                            required
                          >
                            <option value="">Select Type</option>
                            <option value="LMV">LMV</option>
                            <option value="HMV">HMV</option>
                            <option value="Other">Other</option>
                          </select>
                          {item.type === 'Other' && (
                            <input
                              id={`eq-row-${index}-otherTypeComment`}
                              type="text"
                              placeholder="Tractor / Special..."
                              className={`form-control ${validationErrors[`eq-row-${index}-otherTypeComment`] ? 'is-invalid' : ''}`}
                              style={{ padding: '0.25rem 0.4rem', fontSize: '0.75rem' }}
                              value={item.otherTypeComment || ''}
                              onChange={(e) => updateRow(index, 'otherTypeComment', e.target.value)}
                              required
                            />
                          )}
                        </div>
                      )}
                    </td>
                  )}

                  {isDispatch && !disabled && (
                    <td style={{ padding: '0.4rem 0.5rem', textAlign: 'center', fontWeight: 'bold' }}>
                      {item.equipmentName && item.model && item.serialNumber ? (
                        stockQty === 0 ? (
                          <span style={{ color: '#ef4444' }}>Out of Stock</span>
                        ) : (
                          <span style={{ color: '#10b981' }}>{stockQty}</span>
                        )
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontWeight: 'normal' }}>-</span>
                      )}
                    </td>
                  )}

                  <td style={{ padding: '0.4rem 0.5rem' }}>
                    <input
                      id={`eq-row-${index}-quantity`}
                      type="number"
                      min="1"
                      className={`form-control ${validationErrors[`eq-row-${index}-quantity`] ? 'is-invalid' : ''}`}
                      style={{ 
                        padding: '0.3rem 0.5rem', 
                        fontSize: '0.8rem', 
                        textAlign: 'center',
                        borderColor: isExceeded ? '#ef4444' : ''
                      }}
                      disabled={disabled}
                      value={item.quantity || 1}
                      onChange={(e) => handleQuantityChange(index, e.target.value)}
                      required
                    />
                    {isExceeded && (
                      <div style={{ color: '#ef4444', fontSize: '0.7rem', marginTop: '0.2rem', fontWeight: '600', textAlign: 'center' }}>
                        Exceeds Stock
                      </div>
                    )}
                  </td>

                  <td style={{ padding: '0.4rem 0.5rem', textAlign: 'center' }}>
                    {!disabled && (
                      <button
                        type="button"
                        onClick={() => removeRow(index)}
                        className="btn btn-danger"
                        style={{
                          padding: '0.25rem 0.4rem',
                          fontSize: '0.75rem',
                          minWidth: 'auto'
                        }}
                        title="Delete this equipment row"
                      >
                        ✕
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!disabled && (
        <button
          type="button"
          onClick={addRow}
          className="btn btn-secondary"
          style={{
            padding: '0.4rem 0.75rem',
            fontWeight: '500',
            fontSize: '0.8rem'
          }}
        >
          <span style={{ marginRight: '0.35rem' }}>+</span> Add Equipment
        </button>
      )}
    </div>
  );
};

export default EquipmentEntry;
