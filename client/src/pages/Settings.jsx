import { useState, useEffect } from 'react';
import { Store, Percent, Phone, MapPin, AlignCenter, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../config/api';

export default function Settings() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    storeName: '',
    gstPercentage: 18,
    phone: '',
    address: '',
    receiptFooter: ''
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data } = await api.get('/settings');
        setFormData({
          storeName: data.storeName || 'BizSaathi Billing',
          gstPercentage: data.gstPercentage ?? 18,
          phone: data.phone || '',
          address: data.address || '',
          receiptFooter: data.receiptFooter || 'Thank you for your business!'
        });
      } catch (error) {
        toast.error('Failed to load shop configuration parameters.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.put('/settings', formData);
      toast.success('Configuration metrics synchronized successfully!');
    } catch (error) {
      toast.error('Failed to update business system state parameters.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-full text-gray-500">Loading Configuration Engine Context...</div>;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">System Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Configure global variables, tax modules, and dynamic receipt parameters.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Controls Configuration Form Layout */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Business / Store Name</label>
              <div className="relative">
                <Store className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  required
                  value={formData.storeName}
                  onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-sm focus:ring-2 focus:ring-brand-500 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Default Tax / GST Rate (%)</label>
                <div className="relative">
                  <Percent className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="number"
                    required
                    min="0"
                    max="100"
                    value={formData.gstPercentage}
                    onChange={(e) => setFormData({ ...formData, gstPercentage: e.target.value })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-sm focus:ring-2 focus:ring-brand-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Store Helpline / Phone Contact</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g., +91 98765 43210"
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-sm focus:ring-2 focus:ring-brand-500 transition-colors"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Physical Store Address</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <textarea
                  rows="2"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Enter physical address printed on billing papers..."
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-sm focus:ring-2 focus:ring-brand-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Receipt Invoice Footer Message</label>
              <div className="relative">
                <AlignCenter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={formData.receiptFooter}
                  onChange={(e) => setFormData({ ...formData, receiptFooter: e.target.value })}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-sm focus:ring-2 focus:ring-brand-500 transition-colors"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all disabled:opacity-50"
              >
                <Save className="h-4 w-4 mr-2" />
                {isSaving ? 'Synchronizing State...' : 'Commit Configuration Changes'}
              </button>
            </div>
          </form>
        </div>

        {/* Live Thermal Receipt Rendering Preview Card Container */}
        <div className="bg-gray-100 dark:bg-gray-900/40 p-4 rounded-2xl border border-gray-200 dark:border-gray-800 flex flex-col items-center justify-start">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Receipt Preview</p>
          <div className="w-full bg-white text-gray-800 p-5 rounded-xl shadow-md border border-gray-200 font-mono text-xs space-y-4">
            <div className="text-center space-y-1 border-b border-dashed border-gray-300 pb-3">
              <h4 className="text-sm font-black uppercase tracking-tight text-gray-900">{formData.storeName || 'Store Identity'}</h4>
              {formData.phone && <p className="text-[10px] text-gray-500">Contact: {formData.phone}</p>}
              {formData.address && <p className="text-[10px] text-gray-500 leading-tight">{formData.address}</p>}
              <p className="text-[9px] text-gray-400 mt-2">INV-#002491 • 14/06/2026</p>
            </div>
            <div className="space-y-1 text-gray-600">
              <div className="flex justify-between"><span>Sample Item x1</span><span>₹100.00</span></div>
              <div className="flex justify-between text-[10px] text-gray-400"><span>Tax Subtotal ({formData.gstPercentage}%)</span><span>₹{(100 * formData.gstPercentage / 100).toFixed(2)}</span></div>
            </div>
            <div className="border-t border-dashed border-gray-300 pt-2 text-center text-gray-400 text-[10px] italic">
              {formData.receiptFooter}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}