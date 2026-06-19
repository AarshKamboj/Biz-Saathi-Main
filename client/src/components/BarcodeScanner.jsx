import { useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera } from 'lucide-react';

export default function BarcodeScanner({ onScanSuccess, onClose }) {
  const scannerRef = useRef(null);

  useEffect(() => {
    let html5Qrcode;

    // Use a tiny timeout to guarantee React has painted the "#reader" div to the DOM
    const initTimeout = setTimeout(() => {
      try {
        html5Qrcode = new Html5Qrcode("reader");
        scannerRef.current = html5Qrcode;

        html5Qrcode.start(
          // Use "environment" for back camera on mobile, defaults to webcam on laptop
          { facingMode: "environment" }, 
          {
            fps: 15,
            qrbox: (width, height) => {
              // Create an optimized rectangular scanning zone for 1D barcodes
              return { width: Math.min(width * 0.8, 300), height: 120 };
            }
          },
          (decodedText) => {
            // Success callback
            html5Qrcode.stop().then(() => {
              onScanSuccess(decodedText);
            }).catch(err => console.error("Error stopping scanner:", err));
          },
          (errorMessage) => {
            // Keep scanning silently on frame decode failures
          }
        ).catch((err) => {
          console.error("Camera activation failed:", err);
        });
      } catch (error) {
        console.error("Scanner initialization error:", error);
      }
    }, 300);

    // Cleanup when modal closes
    return () => {
      clearTimeout(initTimeout);
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(err => console.error("Cleanup stop failed:", err));
      }
    };
  }, [onScanSuccess]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      
      {/* Modal Container */}
      <div className="relative w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-800 flex flex-col z-10">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-brand-600 dark:text-brand-400" />
            <h3 className="font-bold text-gray-900 dark:text-white">POS Live Scanner</h3>
          </div>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>
        
        {/* Viewport Box */}
        <div className="p-6 bg-gray-950 flex justify-center items-center">
          <div 
            id="reader" 
            className="w-full max-w-sm rounded-xl overflow-hidden bg-black aspect-video border-2 border-brand-500/30"
          />
        </div>
        
        <div className="p-4 text-center bg-gray-50 dark:bg-gray-900 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800">
          Center the product barcode inside the layout rectangle.
        </div>
      </div>
    </div>
  );
}