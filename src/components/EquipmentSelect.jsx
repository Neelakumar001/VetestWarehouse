import React, { useState, useRef, useEffect } from 'react';

// Mock equipment data - replace with API call if needed
const MOCK_EQUIPMENT = [
  { id: 1, name: 'Heavy Duty Coilover', model: 'HDC-2024-01', stock: 25 },
  { id: 2, name: 'Air Suspension Kit', model: 'ASK-2024-02', stock: 15 },
  { id: 3, name: 'Performance Shock', model: 'PS-2024-03', stock: 40 },
  { id: 4, name: 'Lowering Spring', model: 'LS-2024-04', stock: 60 },
  { id: 5, name: 'Sway Bar Kit', model: 'SBK-2024-05', stock: 20 },
  { id: 6, name: 'Stabilizer Link', model: 'SL-2024-06', stock: 80 },
  { id: 7, name: 'Control Arm Assembly', model: 'CAA-2024-07', stock: 12 },
  { id: 8, name: 'Ball Joint Kit', model: 'BJK-2024-08', stock: 35 },
];

const EquipmentSelect = ({ value, onChange, placeholder = "Select Equipment", disabled = false, autoFocus = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredEquipment, setFilteredEquipment] = useState(MOCK_EQUIPMENT);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const filtered = MOCK_EQUIPMENT.filter(equip =>
      equip.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      equip.model.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredEquipment(filtered);
  }, [searchTerm]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (equipment) => {
    onChange({
      serialNumber: '',
      equipmentName: equipment.name,
      model: equipment.model,
      availableStock: equipment.stock,
      qty: 1
    });
    setIsOpen(false);
    setSearchTerm('');
  };

  const selectedEquipment = value?.equipmentName ? 
    MOCK_EQUIPMENT.find(e => e.name === value.equipmentName) : null;

  return (
    <div ref={containerRef} className="equipment-select-container">
      <div className="equipment-select-input-wrapper">
        <input
          ref={inputRef}
          type="text"
          className="form-control equipment-select-input"
          placeholder={placeholder}
          value={isOpen ? searchTerm : value?.equipmentName || ''}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => {
            setIsOpen(true);
            setSearchTerm('');
          }}
          disabled={disabled}
          autoFocus={autoFocus}
          style={{ padding: '0.75rem 1rem', fontSize: '0.95rem' }}
        />
        <button
          type="button"
          className="equipment-select-toggle"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          style={{
            position: 'absolute',
            right: '0.5rem',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontSize: '1.2rem'
          }}
        >
          {isOpen ? '▼' : '▶'}
        </button>
      </div>

      {isOpen && (
        <div className="equipment-select-dropdown">
          {filteredEquipment.length > 0 ? (
            filteredEquipment.map((equipment) => (
              <div
                key={equipment.id}
                className="equipment-select-option"
                onClick={() => handleSelect(equipment)}
              >
                <div className="equipment-option-main">
                  <strong>{equipment.name}</strong>
                  <span className="equipment-model">{equipment.model}</span>
                </div>
                <div className="equipment-option-stock">
                  <span className="stock-badge">
                    Stock: {equipment.stock}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="equipment-select-no-results">
              No equipment found matching "{searchTerm}"
            </div>
          )}
        </div>
      )}

      {selectedEquipment && value?.equipmentName && !isOpen && (
        <div className="equipment-select-details" style={{ marginTop: '0.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.85rem' }}>
            <div>
              <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Model:</span>
              <div style={{ fontWeight: 600, marginTop: '0.25rem' }}>{selectedEquipment.model}</div>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Available Stock:</span>
              <div style={{ fontWeight: 600, marginTop: '0.25rem', color: 'var(--success)' }}>
                {selectedEquipment.stock} units
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EquipmentSelect;
