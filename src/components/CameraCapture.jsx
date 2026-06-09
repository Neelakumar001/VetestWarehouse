import React, { useRef, useEffect, useState } from 'react';

const CameraCapture = ({ onCapture, onClose, isMobile }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [error, setError] = useState('');
  const [facingMode, setFacingMode] = useState('environment');
  const [isCapturing, setIsCapturing] = useState(false);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const constraints = {
          video: {
            facingMode: isMobile ? facingMode : 'user'
          },
          audio: false
        };

        const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
        setError('');
      } catch (err) {
        console.error('Camera access error:', err);
        setError('Unable to access camera. Please check permissions.');
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [facingMode, isMobile]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      setIsCapturing(true);
      const context = canvasRef.current.getContext('2d');
      canvasRef.current.width = videoRef.current.videoWidth;
      canvasRef.current.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0);

      canvasRef.current.toBlob((blob) => {
        onCapture(blob);
        setIsCapturing(false);
      }, 'image/jpeg', 0.9);
    }
  };

  const toggleCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  return (
    <div className="camera-modal-overlay">
      <div className="camera-modal-content">
        <div className="camera-modal-header">
          <h3>{isMobile ? 'Capture Photo' : 'Webcam Capture'}</h3>
          <button 
            onClick={onClose} 
            className="btn btn-secondary" 
            style={{ padding: '0.25rem 0.5rem', background: 'transparent', border: 'none', fontSize: '1.5rem' }}
          >
            ×
          </button>
        </div>

        <div className="camera-modal-body">
          {error && <div className="alert alert-danger">{error}</div>}

          <div className="camera-preview-container">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="camera-preview"
              style={{ width: '100%', borderRadius: '12px' }}
            />
          </div>

          <canvas 
            ref={canvasRef} 
            style={{ display: 'none' }}
          />
        </div>

        <div className="camera-modal-footer">
          {isMobile && (
            <button 
              onClick={toggleCamera} 
              className="btn btn-secondary"
              style={{ padding: '0.65rem 1.25rem' }}
              disabled={isCapturing}
            >
              🔄 Flip Camera
            </button>
          )}
          <button 
            onClick={onClose} 
            className="btn btn-secondary"
            style={{ padding: '0.65rem 1.25rem' }}
            disabled={isCapturing}
          >
            Cancel
          </button>
          <button 
            onClick={capturePhoto} 
            className="btn btn-success"
            style={{ padding: '0.65rem 1.25rem' }}
            disabled={isCapturing}
          >
            {isCapturing ? '📷 Capturing...' : '📷 Capture Photo'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CameraCapture;
