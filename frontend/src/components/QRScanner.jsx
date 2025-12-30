import React, { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/library';
import { Camera, XCircle, RefreshCw, AlertCircle, Keyboard } from 'lucide-react';

const QRScanner = ({ onScanSuccess, isScanning }) => {
  const videoRef = useRef(null);
  const [codeReader, setCodeReader] = useState(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);
  const [videoDevices, setVideoDevices] = useState([]);
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [scanCount, setScanCount] = useState(0);

  useEffect(() => {
    if (isScanning) {
      initializeScanner();
    } else {
      cleanupScanner();
    }

    return () => {
      cleanupScanner();
    };
  }, [isScanning, scanCount]); // Re-initialize when scanCount changes

  const cleanupScanner = () => {
    if (codeReader) {
      try {
        codeReader.reset();
        console.log('✅ Scanner cleaned up');
      } catch (err) {
        console.error('Cleanup error:', err);
      }
    }
    setScanning(false);
    setCodeReader(null);
  };

  const initializeScanner = async () => {
    try {
      setError('');
      cleanupScanner(); // Clean up any existing scanner
      
      const reader = new BrowserMultiFormatReader();
      setCodeReader(reader);

      // Get available video devices
      const devices = await reader.listVideoInputDevices();
      console.log('Available cameras:', devices);

      if (devices.length === 0) {
        setError('No camera found. Please connect a camera or use manual entry.');
        setShowManualEntry(true);
        return;
      }

      setVideoDevices(devices);

      // Prefer back camera for mobile
      const backCamera = devices.find(device => 
        device.label.toLowerCase().includes('back') || 
        device.label.toLowerCase().includes('environment')
      );
      
      const deviceId = backCamera ? backCamera.deviceId : devices[0].deviceId;
      setSelectedDeviceId(deviceId);

      startScanning(reader, deviceId);
    } catch (err) {
      console.error('Scanner initialization error:', err);
      setError(`Camera error: ${err.message}. Try manual entry.`);
      setShowManualEntry(true);
    }
  };

  const startScanning = async (reader, deviceId) => {
    try {
      setScanning(true);
      
      await reader.decodeFromVideoDevice(
        deviceId,
        videoRef.current,
        (result, err) => {
          if (result) {
            console.log('✅ QR Code detected:', result.getText());
            onScanSuccess(result.getText());
            cleanupScanner(); // Clean up after successful scan
          }
        }
      );

      console.log('✅ Camera started successfully');
    } catch (err) {
      console.error('Start scanning error:', err);
      setError(`Failed to start camera: ${err.message}`);
      setShowManualEntry(true);
      setScanning(false);
    }
  };

  const switchCamera = () => {
    if (videoDevices.length > 1) {
      cleanupScanner();
      const currentIndex = videoDevices.findIndex(d => d.deviceId === selectedDeviceId);
      const nextIndex = (currentIndex + 1) % videoDevices.length;
      setScanCount(prev => prev + 1); // Trigger re-initialization
    }
  };

  const retryScan = () => {
    setError('');
    setShowManualEntry(false);
    setScanCount(prev => prev + 1); // Trigger re-initialization
  };

  const handleManualEntry = () => {
    const input = document.getElementById('manual-booking-id');
    const value = input.value.trim();
    
    if (!value) {
      alert('Please enter a booking ID');
      return;
    }

    const qrData = JSON.stringify({
      bookingId: value,
      name: 'Manual Entry',
      phone: '0000000000',
      timestamp: Date.now()
    });

    onScanSuccess(qrData);
    input.value = '';
  };

  if (!isScanning) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Camera Scanner */}
      {!showManualEntry && (
        <div className="relative">
          {/* Video Preview */}
          <div className="relative rounded-2xl overflow-hidden bg-black" style={{ minHeight: '400px' }}>
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              style={{ minHeight: '400px' }}
              autoPlay
              playsInline
              muted
            />
            
            {/* Scanning Overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="relative w-64 h-64">
                <div className="absolute inset-0 border-4 border-white rounded-2xl"></div>
                
                <div className="absolute -top-2 -left-2 w-12 h-12 border-t-8 border-l-8 border-green-400 rounded-tl-2xl"></div>
                <div className="absolute -top-2 -right-2 w-12 h-12 border-t-8 border-r-8 border-green-400 rounded-tr-2xl"></div>
                <div className="absolute -bottom-2 -left-2 w-12 h-12 border-b-8 border-l-8 border-green-400 rounded-bl-2xl"></div>
                <div className="absolute -bottom-2 -right-2 w-12 h-12 border-b-8 border-r-8 border-green-400 rounded-br-2xl"></div>
                
                {scanning && (
                  <div className="absolute inset-0 overflow-hidden rounded-2xl">
                    <div className="absolute w-full h-1 bg-green-400 shadow-lg shadow-green-400/50 animate-scan"></div>
                  </div>
                )}
              </div>
            </div>

            {/* Controls */}
            <div className="absolute top-4 right-4 flex gap-2 z-10">
              {videoDevices.length > 1 && (
                <button
                  onClick={switchCamera}
                  className="p-3 bg-white/90 backdrop-blur rounded-full hover:bg-white transition shadow-lg"
                  title="Switch Camera"
                >
                  <RefreshCw size={20} className="text-gray-800" />
                </button>
              )}
              <button
                onClick={retryScan}
                className="p-3 bg-blue-500/90 backdrop-blur rounded-full hover:bg-blue-600 transition shadow-lg"
                title="Retry Scan"
              >
                <RefreshCw size={20} className="text-white" />
              </button>
              <button
                onClick={() => setShowManualEntry(true)}
                className="p-3 bg-purple-500/90 backdrop-blur rounded-full hover:bg-purple-600 transition shadow-lg"
                title="Manual Entry"
              >
                <Keyboard size={20} className="text-white" />
              </button>
            </div>
          </div>

          {/* Status */}
          {scanning && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <p className="text-green-700 text-sm font-medium">
                Camera Active - Hold QR code steady in frame
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl">
              <div className="flex items-start gap-2">
                <XCircle className="text-red-600 flex-shrink-0" size={20} />
                <div className="flex-1">
                  <p className="text-red-700 text-sm font-semibold">{error}</p>
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={retryScan}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition"
                    >
                      Retry Camera
                    </button>
                    <button
                      onClick={() => setShowManualEntry(true)}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 transition"
                    >
                      Use Manual Entry
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <div className="flex items-start gap-2">
              <Camera className="text-blue-600 flex-shrink-0 mt-0.5" size={18} />
              <div>
                <p className="text-xs text-blue-800 font-semibold mb-2">Scanning Tips:</p>
                <ul className="text-xs text-blue-700 space-y-1">
                  <li>✓ Hold QR code 15-20cm from camera</li>
                  <li>✓ Keep QR within the green corners</li>
                  <li>✓ Ensure good lighting</li>
                  <li>✓ Detection is automatic</li>
                  <li>✓ Click retry if scan doesn't work</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manual Entry */}
      {showManualEntry && (
        <div className="relative">
          <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-8 border-2 border-purple-200">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full mb-4">
                  <Keyboard className="text-white" size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Manual Entry</h3>
                <p className="text-gray-600 text-sm">Enter booking ID to verify</p>
              </div>
              {!error && (
                <button
                  onClick={() => {
                    setShowManualEntry(false);
                    retryScan();
                  }}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 transition flex items-center gap-2"
                >
                  <Camera size={16} />
                  Use Camera
                </button>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Booking ID
                </label>
                <input
                  type="text"
                  id="manual-booking-id"
                  placeholder="BK1735329600123"
                  className="w-full px-4 py-3 border-2 border-purple-300 rounded-xl focus:border-purple-500 focus:outline-none font-mono text-lg text-center tracking-wider uppercase"
                  autoFocus
                  autoComplete="off"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleManualEntry();
                    }
                  }}
                  onInput={(e) => {
                    e.target.value = e.target.value.toUpperCase();
                  }}
                />
              </div>

              <button
                onClick={handleManualEntry}
                className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold text-lg hover:shadow-lg transition"
              >
                Verify Entry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QRScanner;