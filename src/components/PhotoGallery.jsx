import React, { useState } from 'react';

const PhotoGallery = ({ photos, onRemove, maxPhotos = 5 }) => {
  const [expandedIndex, setExpandedIndex] = useState(null);

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!photos || photos.length === 0) {
    return null;
  }

  return (
    <div className="photo-gallery-container">
      <div className="photo-gallery-header">
        <h4>📸 Captured Photos ({photos.length}/{maxPhotos})</h4>
        {photos.length > 0 && (
          <span className="photo-count-badge">{photos.length}</span>
        )}
      </div>

      <div className="photo-gallery-grid">
        {photos.map((photo, index) => (
          <div 
            key={index} 
            className="photo-gallery-item"
            onClick={() => setExpandedIndex(index)}
          >
            <div className="photo-thumbnail">
              <img src={photo.preview} alt={`Photo ${index + 1}`} />
              <div className="photo-overlay">
                <button className="btn btn-secondary" style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}>
                  👁 View
                </button>
              </div>
            </div>
            <div className="photo-info">
              <p className="photo-timestamp">{formatDate(photo.timestamp)}</p>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(index);
                }}
                className="btn btn-danger"
                style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem', marginTop: '0.5rem', width: '100%' }}
                title="Remove this photo"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Expanded View Modal */}
      {expandedIndex !== null && (
        <div 
          className="modal-overlay"
          onClick={() => setExpandedIndex(null)}
        >
          <div className="photo-expanded-container" onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={() => setExpandedIndex(null)}
              className="btn btn-secondary"
              style={{ 
                position: 'absolute', 
                top: '1rem', 
                right: '1rem', 
                padding: '0.35rem 0.6rem', 
                fontSize: '1.25rem',
                background: 'rgba(0, 0, 0, 0.5)',
                color: 'white',
                border: 'none',
                zIndex: 10
              }}
            >
              ×
            </button>
            <img 
              src={photos[expandedIndex].preview} 
              alt={`Photo ${expandedIndex + 1}`}
              style={{ maxWidth: '90%', maxHeight: '90%', objectFit: 'contain', borderRadius: '12px' }}
            />
            <div style={{ marginTop: '1rem', textAlign: 'center', color: '#6c757d' }}>
              <p>{formatDate(photos[expandedIndex].timestamp)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhotoGallery;
