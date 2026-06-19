import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ScanBarcode, Plus, Minus, Trash2, Receipt, Banknote, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../config/api';
import BarcodeScanner from '../components/BarcodeScanner';

export default function Billing() {
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [isScanning, setIsScanning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Database States
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [gstRate, setGstRate] = useState(18);

  // Fetch all required data when the POS loads AND keep products synced
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [productsRes, customersRes, settingsRes] = await Promise.all([
          api.get('/products'),
          api.get('/customers'),
          api.get('/settings')
        ]);
        
        setProducts(productsRes.data);
        setCustomers(customersRes.data);
        if (settingsRes.data && settingsRes.data.gstPercentage !== undefined) {
          setGstRate(settingsRes.data.gstPercentage);
        }
      } catch (error) {
        console.error("Could not fetch initial data", error);
        toast.error("Failed to load POS data");
      }
    };
    
    // 1. Run immediately on load
    fetchInitialData();

    // 2. THE HEARTBEAT: Silently fetch products every 2 seconds
    const syncInterval = setInterval(async () => {
      try {
        const { data } = await api.get('/products');
        setProducts(data); // Instantly updates UI if phone adds an item or stock changes
      } catch (error) {
        // Silently ignore so it doesn't spam errors if network blips
      }
    }, 2000);

    // 3. Cleanup the interval when leaving the page
    return () => clearInterval(syncInterval);
  }, []);

  // Filter products based on search bar instantly
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.barcode.includes(searchTerm)
  );

  // Add a product to the cart (from Card Click or Scanner)
  const addToCart = (product) => {
    if (product.stock <= 0) {
      toast.error('Product is out of stock!');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item._id === product._id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          toast.error(`Only ${product.stock} units available in inventory!`);
          return prev;
        }
        return prev.map((item) => item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  // Handle successful Camera Scan
  const handleScanSuccess = async (code) => {
    setIsScanning(false);
    const sanitizedCode = code.trim();
    
    // Look for the product in our locally loaded inventory first!
    const foundProduct = products.find(p => p.barcode === sanitizedCode);
    
    if (foundProduct) {
      addToCart(foundProduct);
      toast.success(`Scanned: ${foundProduct.name}`);
    } else {
      toast.error('Product barcode not found in your inventory!');
    }
  };

  // Cart Management
  const updateQuantity = (id, delta, maxStock) => {
    setCart((prev) => prev.map((item) => {
      if (item._id === id) {
        const newQty = item.quantity + delta;
        if (newQty > maxStock) {
           toast.error(`Only ${maxStock} units available`);
           return item;
        }
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }));
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((item) => item._id !== id));

  // Financials
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const gst = subtotal * (gstRate / 100);
  const grandTotal = subtotal + gst;

  // Checkout Logic
  const handleCheckout = async () => {
    setIsLoading(true);
    try {
      const formattedItems = cart.map(item => ({
        product: item._id,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        cartQuantity: item.quantity // Needed for your backend logic
      }));

      await api.post('/sales', {
        items: formattedItems,
        paymentMethod,
        customerId: selectedCustomer || null 
      });

      toast.success('Invoice Generated Successfully!');
      setCart([]); 
      setPaymentMethod('UPI'); 
      setSelectedCustomer('');
      
      // Force an immediate refresh right after checkout
      const { data: refreshedProducts } = await api.get('/products');
      setProducts(refreshedProducts);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Checkout failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col lg:flex-row gap-6 relative">
      
      {isScanning && (
        <BarcodeScanner 
          onScanSuccess={handleScanSuccess} 
          onClose={() => setIsScanning(false)} 
        />
      )}

      {/* LEFT COLUMN: Visual Product Catalog */}
      <div className="flex-[3] flex flex-col bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm overflow-hidden min-h-[50vh]">
        {/* Search Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search by name or barcode..." 
              className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setIsScanning(true)}
            className="px-4 py-3 bg-brand-50 text-brand-600 rounded-lg hover:bg-brand-100 flex items-center gap-2 font-medium border border-brand-200 transition-colors shrink-0"
          >
            <ScanBarcode className="h-5 w-5" />
            <span className="hidden sm:inline">Camera</span>
          </button>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50/50 dark:bg-gray-900/50">
          {products.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
               <ShoppingBag className="h-16 w-16 opacity-20" />
               <p className="text-lg font-medium">No Products Available</p>
               <p className="text-sm">Go to the Inventory tab to add your first item.</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center text-gray-500 py-10">No products match your search.</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProducts.map((product) => (
                <button
                  key={product._id}
                  onClick={() => addToCart(product)}
                  disabled={product.stock <= 0}
                  className={`relative flex flex-col text-left p-4 rounded-xl border transition-all active:scale-95 ${
                    product.stock <= 0 
                      ? 'border-red-200 bg-red-50 dark:border-red-900/30 dark:bg-red-900/10 opacity-75 cursor-not-allowed' 
                      : 'border-gray-200 bg-white hover:border-brand-300 hover:shadow-md dark:border-gray-700 dark:bg-gray-800'
                  }`}
                >
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 dark:text-white line-clamp-2 leading-tight mb-1">{product.name}</h3>
                    <p className="text-xs text-gray-500">{product.category}</p>
                  </div>
                  <div className="mt-4 flex items-end justify-between">
                    <span className="text-lg font-black text-brand-600 dark:text-brand-400">₹{product.price}</span>
                    <span className={`text-xs font-bold px-2 py-1 rounded-md ${product.stock <= 0 ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>
                      {product.stock} left
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Active Cart & Checkout */}
      <div className="flex-[2] flex flex-col bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm min-w-[320px]">
        
        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
             <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                <Receipt className="h-12 w-12 opacity-20" />
                <p className="text-sm">Cart is empty. Click a product to add.</p>
             </div>
          ) : (
            <AnimatePresence>
              {cart.map((item) => (
                <motion.div key={item._id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 0.9 }} className="flex flex-col gap-2 p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white">{item.name}</h4>
                      <p className="text-xs text-gray-500">₹{item.price} each</p>
                    </div>
                    <button onClick={() => removeFromCart(item._id)} className="text-gray-400 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <div className="flex items-center bg-white dark:bg-gray-900 rounded-md border border-gray-200 dark:border-gray-700 shadow-sm">
                      <button onClick={() => updateQuantity(item._id, -1, item.stock)} className="px-2 py-1 text-gray-600 hover:text-brand-600"><Minus className="h-3 w-3" /></button>
                      <span className="w-8 text-center text-sm font-bold text-gray-900 dark:text-white">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item._id, 1, item.stock)} className="px-2 py-1 text-gray-600 hover:text-brand-600"><Plus className="h-3 w-3" /></button>
                    </div>
                    <span className="text-sm font-bold text-gray-900 dark:text-white">₹{item.price * item.quantity}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Checkout Bottom Section */}
        <div className="border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 flex flex-col mt-auto shrink-0">
          <div className="p-4 space-y-3 border-b border-gray-200 dark:border-gray-800">
             <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400"><span>Subtotal</span><span className="font-medium text-gray-900 dark:text-white">₹{subtotal.toFixed(2)}</span></div>
             <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400"><span>GST ({gstRate}%)</span><span className="font-medium text-gray-900 dark:text-white">₹{gst.toFixed(2)}</span></div>
             <div className="pt-2 flex justify-between items-center">
               <span className="text-lg font-bold text-gray-900 dark:text-white">Grand Total</span>
               <span className="text-2xl font-black text-brand-600 dark:text-brand-400">₹{grandTotal.toFixed(2)}</span>
             </div>
          </div>
          
          <div className="p-4 pt-3 space-y-4">
            <div>
              <select 
                value={selectedCustomer} 
                onChange={(e) => setSelectedCustomer(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-brand-500"
              >
                <option value="">Walk-in Customer (No Link)</option>
                {customers.map(c => (
                  <option key={c._id} value={c._id}>{c.name} ({c.phone})</option>
                ))}
              </select>
            </div>

             <div className="grid grid-cols-2 gap-3">
               <button 
                 onClick={() => setPaymentMethod('UPI')}
                 className={`py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 border ${paymentMethod === 'UPI' ? 'border-brand-500 bg-brand-50 text-brand-600' : 'border-gray-200 text-gray-600 hover:bg-white dark:hover:bg-gray-800'}`}
               >
                 <ScanBarcode className="h-4 w-4" /> UPI
               </button>
               <button 
                 onClick={() => setPaymentMethod('CASH')}
                 className={`py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 border ${paymentMethod === 'CASH' ? 'border-green-500 bg-green-50 text-green-600' : 'border-gray-200 text-gray-600 hover:bg-white dark:hover:bg-gray-800'}`}
               >
                 <Banknote className="h-4 w-4" /> Cash
               </button>
             </div>
             
             <button 
               onClick={handleCheckout}
               disabled={cart.length === 0 || isLoading}
               className="w-full py-3.5 bg-brand-600 hover:bg-brand-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-xl font-bold text-lg shadow-md transition-all active:scale-[0.98]"
             >
               {isLoading ? 'Processing...' : 'Charge ₹' + grandTotal.toFixed(2)}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}