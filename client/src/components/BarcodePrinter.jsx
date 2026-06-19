import React, { useRef } from 'react';
import Barcode from 'react-barcode';
import { Printer, X } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BarcodePrinter({ products, onClose }) {
  const printRef = useRef(null);

  const handlePrint = () => {
    const printContent = printRef.current;
    const originalContent = document.body.innerHTML;

    // Temporarily replace the entire page content with just the barcode grid
    document.body.innerHTML = printContent.innerHTML;
    window.print();
    // Restore the original React app structure
    document.body.innerHTML = originalContent;
    window.location.reload(); // Reload to restore React state bindings
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      {/* Dark Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm" 
        onClick={onClose}
      />
      
      {/* Modal Container */}
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
        className="relative w-full max-w-5xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 flex flex-col h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Print Barcode Stickers</h2>
            <p className="text-sm text-gray-500 mt-1">Load sticker paper (A4 size) into your printer.</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-medium transition-colors shadow-sm"
            >
              <Printer className="h-4 w-4" />
              Print Sheet
            </button>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Preview Area */}
        <div className="flex-1 overflow-y-auto p-8 bg-gray-100 dark:bg-gray-950">
          
          {/* A4 Paper Simulation Canvas (Hidden during actual print, used for preview) */}
          <div 
            ref={printRef} 
            className="bg-white mx-auto shadow-sm p-8"
            style={{ 
              width: '210mm', 
              minHeight: '297mm',
              // Use CSS Grid to automatically flow 3 stickers per row
            }}
          >
             {/* We apply a special print-only class to remove shadows and margins when sending to the physical printer */}
             <style>
               {`
                 @media print {
                   body * { visibility: hidden; }
                   .print-container, .print-container * { visibility: visible; }
                   .print-container { position: absolute; left: 0; top: 0; width: 100%; margin: 0; padding: 0; box-shadow: none; }
                   @page { margin: 10mm; }
                 }
               `}
             </style>

            <div className="print-container grid grid-cols-3 gap-x-4 gap-y-8">
              {products.map((product) => (
                <div key={product._id} className="flex flex-col items-center justify-center p-4 border border-dashed border-gray-300 rounded text-center">
                  <h4 className="text-xs font-bold text-gray-900 truncate w-full mb-1">{product.name}</h4>
                  <p className="text-[10px] text-gray-500 mb-2">₹{product.price}</p>
                  
                  {/* The actual barcode visual */}
                  <Barcode 
                    value={product.barcode} 
                    width={1.5} 
                    height={40} 
                    fontSize={12}
                    margin={0}
                    displayValue={true}
                  />
                </div>
              ))}
            </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
}