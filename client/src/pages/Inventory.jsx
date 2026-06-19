import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Trash2, X, Printer, ScanBarcode } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../config/api';
import BarcodePrinter from '../components/BarcodePrinter';
import BarcodeScanner from '../components/BarcodeScanner';

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State - ADDED COST PRICE AND MINIMUM STOCK
  const [formData, setFormData] = useState({
    name: '',
    category: 'Electronics',
    costPrice: '',
    price: '',
    stock: '',
    minimumStockLevel: '5', // Default warning threshold
    barcode: ''
  });

  // Fetch Products
  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (error) {
      toast.error('Failed to load inventory');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Handle Add Product
  const handleAddProduct = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const finalBarcode = formData.barcode || Math.floor(100000000000 + Math.random() * 900000000000).toString();
      
      const payload = {
        ...formData,
        costPrice: Number(formData.costPrice || 0),
        price: Number(formData.price),
        stock: Number(formData.stock),
        minimumStockLevel: Number(formData.minimumStockLevel || 5),
        barcode: finalBarcode
      };

      await api.post('/products', payload);
      toast.success('Product added successfully!');
      
      setIsModalOpen(false);
      // Reset form with the new fields
      setFormData({ name: '', category: 'Electronics', costPrice: '', price: '', stock: '', minimumStockLevel: '5', barcode: '' });
      fetchProducts(); 
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add product');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle successful camera scan with Global Auto-Fetch
  const handleScanSuccess = async (decodedText) => {
    const cleanBarcode = decodedText.trim();
    setIsScanning(false);
    
    setFormData(prev => ({ ...prev, barcode: cleanBarcode }));
    const loadingToast = toast.loading('Searching global database...');

    try {
      const response = await fetch(`https://world.openfoodfacts.org/api/v0/product/${cleanBarcode}.json`);
      const data = await response.json();

      if (data.status === 1 && data.product && data.product.product_name) {
        setFormData(prev => ({ 
          ...prev, 
          name: data.product.product_name,
          category: 'Groceries' 
        }));
        toast.success(`Found: ${data.product.product_name}!`, { id: loadingToast });
      } else {
        toast.error('Not found globally. Please enter name manually.', { id: loadingToast });
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      console.error("Global fetch failed", error);
      toast.error('Could not connect to global database.');
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.barcode.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      
      {/* Attach Scanner Overlay */}
      {isScanning && (
        <BarcodeScanner 
          onScanSuccess={handleScanSuccess} 
          onClose={() => setIsScanning(false)} 
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Inventory</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your products, pricing, and stock levels.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsPrintModalOpen(true)}
            disabled={products.length === 0}
            className="inline-flex items-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            <Printer className="h-4 w-4 mr-2" />
            Print Labels
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center px-4 py-2 bg-brand-600 hover:bg-brand-700 rounded-lg text-sm font-medium text-white shadow-sm transition-colors"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by product name or barcode..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-sm focus:ring-2 focus:ring-brand-500 transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800">
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Product</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Barcode</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Pricing & Profit</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Stock Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {isLoading ? (
                <tr><td colSpan="5" className="text-center py-10 text-gray-500">Loading inventory...</td></tr>
              ) : filteredProducts.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-10 text-gray-500">No products found. Add one!</td></tr>
              ) : (
                filteredProducts.map((product) => {
                  // --- SMART CALCULATIONS ---
                  const profitMargin = product.price > 0 ? (((product.price - product.costPrice) / product.price) * 100).toFixed(1) : 0;
                  const isLowStock = product.stock <= (product.minimumStockLevel || 5);

                  return (
                    <tr key={product._id} className={`transition-colors group ${isLowStock ? 'bg-red-50/50 dark:bg-red-900/10' : 'hover:bg-gray-50 dark:hover:bg-gray-800/25'}`}>
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-gray-900 dark:text-white">{product.name}</div>
                        <div className="text-xs text-gray-500">{product.category}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 font-mono">{product.barcode}</td>
                      
                      {/* PRICING & PROFIT COLUMN */}
                      <td className="px-6 py-4">
                        <div className="text-xs text-gray-500">Cost: ₹{product.costPrice || 0}</div>
                        <div className="text-sm font-bold text-gray-900 dark:text-white">Sell: ₹{product.price}</div>
                        <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold ${profitMargin > 30 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                          {profitMargin}% Margin
                        </span>
                      </td>

                      {/* STOCK STATUS COLUMN */}
                      <td className="px-6 py-4">
                        <div className={`text-sm font-bold ${isLowStock ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
                          {product.stock} units
                        </div>
                        {isLowStock ? (
                          <div className="text-xs text-red-500 font-bold mt-1">Low Stock! (Min: {product.minimumStockLevel || 5})</div>
                        ) : (
                          <div className="text-xs text-green-600 dark:text-green-400 font-medium mt-1">Healthy</div>
                        )}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <button className="text-red-500 hover:text-red-700 p-2"><Trash2 className="h-4 w-4" /></button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Product Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', bounce: 0, duration: 0.4 }} className="relative w-full max-w-md bg-white dark:bg-gray-900 h-full shadow-2xl flex flex-col border-l border-gray-200 dark:border-gray-800">
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add New Product</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-500"><X className="h-6 w-6" /></button>
              </div>

              <form onSubmit={handleAddProduct} className="p-6 flex-1 overflow-y-auto space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Name *</label>
                  <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-500" placeholder="e.g., Wireless Mouse" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                  <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-500">
                    <option>Electronics</option>
                    <option>Groceries</option>
                    <option>Medical</option>
                    <option>Stationery</option>
                    <option>Fashion</option>
                  </select>
                </div>

                {/* PRICING GRID */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cost Price (₹) *</label>
                    <input type="number" required min="0" value={formData.costPrice} onChange={(e) => setFormData({...formData, costPrice: e.target.value})} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-500" placeholder="e.g. 50" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Selling Price (₹) *</label>
                    <input type="number" required min="0" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-500" placeholder="e.g. 100" />
                  </div>
                </div>
                
                {/* STOCK GRID */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Current Stock *</label>
                    <input type="number" required min="0" value={formData.stock} onChange={(e) => setFormData({...formData, stock: e.target.value})} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-500" placeholder="e.g. 50" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Low Stock Alert *</label>
                    <input type="number" required min="0" value={formData.minimumStockLevel} onChange={(e) => setFormData({...formData, minimumStockLevel: e.target.value})} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-500" placeholder="e.g. 5" />
                  </div>
                </div>
                
                {/* BARCODE INPUT WITH SCAN BUTTON */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Barcode (Optional)</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={formData.barcode} 
                      onChange={(e) => setFormData({...formData, barcode: e.target.value})} 
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-500 font-mono" 
                      placeholder="Leave blank to auto-generate" 
                    />
                    <button
                      type="button"
                      onClick={() => setIsScanning(true)}
                      className="px-3 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg flex items-center justify-center text-gray-600 dark:text-gray-300 transition-colors tooltip-trigger"
                      title="Scan Barcode with Camera"
                    >
                      <ScanBarcode className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                <div className="pt-6">
                  <button type="submit" disabled={isSubmitting} className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-bold shadow-md transition-colors disabled:opacity-50">
                    {isSubmitting ? 'Saving Product...' : 'Save Product'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isPrintModalOpen && (
          <BarcodePrinter products={products} onClose={() => setIsPrintModalOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}