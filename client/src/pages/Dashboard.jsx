import { useState, useEffect } from 'react';
import { IndianRupee, TrendingUp, Users, Package, ArrowUpRight, ArrowDownRight, AlertTriangle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import api from '../config/api';

export default function Dashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalProducts: 0,
    lowStockCount: 0,
    totalSalesCount: 0,
    chartData: [],
    recentSales: []
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch both analytics and the raw product list at the same time
        const [analyticsRes, productsRes] = await Promise.all([
          api.get('/analytics'),
          api.get('/products')
        ]);
        
        setStats(analyticsRes.data);

        // Filter out products that are at or below their minimum stock level
        const criticalStock = productsRes.data.filter(p => p.stock <= (p.minimumStockLevel || 5));
        setLowStockItems(criticalStock);

      } catch (error) {
        toast.error('Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (isLoading) {
    return <div className="flex items-center justify-center h-full text-gray-500">Loading Dashboard...</div>;
  }

  // Format date helper
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Business Overview</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Track your sales, inventory, and growth.</p>
      </div>

      {/* --- NEW CRITICAL ALERTS WIDGET --- */}
      {lowStockItems.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-2xl border border-red-200 dark:border-red-800/30 shadow-sm animate-fade-in">
          <h3 className="text-lg font-bold text-red-900 dark:text-red-400 flex items-center gap-2 mb-4">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            Action Required: Critical Stock Alerts
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lowStockItems.map(item => (
              <div key={item._id} className="flex justify-between items-center p-4 bg-white dark:bg-gray-800 rounded-xl border border-red-100 dark:border-red-800/30 shadow-sm">
                <div>
                  <p className="font-bold text-gray-900 dark:text-white">{item.name}</p>
                  <p className="text-xs text-red-600 dark:text-red-400 font-medium mt-0.5">Threshold: {item.minimumStockLevel || 5}</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-red-600 dark:text-red-400">{item.stock}</span>
                  <span className="text-[10px] uppercase font-bold text-gray-500 block">Units Left</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Revenue Card */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1">Total Revenue</p>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">₹{stats.totalRevenue.toLocaleString()}</h3>
            </div>
            <div className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 p-3 rounded-xl">
              <IndianRupee className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-emerald-500 flex items-center font-medium"><ArrowUpRight className="h-4 w-4 mr-1"/> +12.5%</span>
            <span className="text-gray-400 ml-2">vs last week</span>
          </div>
        </div>

        {/* Sales Card */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1">Total Sales</p>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalSalesCount}</h3>
            </div>
            <div className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 p-3 rounded-xl">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-emerald-500 flex items-center font-medium"><ArrowUpRight className="h-4 w-4 mr-1"/> +8.2%</span>
            <span className="text-gray-400 ml-2">vs last week</span>
          </div>
        </div>

        {/* Customers Card */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1">Active Products</p>
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalProducts}</h3>
            </div>
            <div className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 p-3 rounded-xl">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-emerald-500 flex items-center font-medium"><ArrowUpRight className="h-4 w-4 mr-1"/> +3.1%</span>
            <span className="text-gray-400 ml-2">vs last week</span>
          </div>
        </div>

        {/* Low Stock Card */}
        <div className={`bg-white dark:bg-gray-900 p-6 rounded-2xl border ${lowStockItems.length > 0 ? 'border-red-300 dark:border-red-800/50 shadow-red-100 dark:shadow-none' : 'border-gray-100 dark:border-gray-800'} shadow-sm flex flex-col justify-between transition-colors`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1">Low Stock Items</p>
              <h3 className={`text-3xl font-bold ${lowStockItems.length > 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>{stats.lowStockCount}</h3>
            </div>
            <div className={`${lowStockItems.length > 0 ? 'bg-red-50 dark:bg-red-900/30 text-red-600' : 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600'} p-3 rounded-xl transition-colors`}>
              {lowStockItems.length > 0 ? <AlertTriangle className="h-5 w-5" /> : <Package className="h-5 w-5" />}
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-gray-500 flex items-center font-medium">Needs Reordering</span>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left Side: Revenue Chart */}
        <div className="xl:col-span-2 bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Revenue This Week</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} dx={-10} tickFormatter={(value) => value === 0 ? '0' : value} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => [`₹${value}`, 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Side: Recent Invoices */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recent Invoices</h2>
            <button className="text-indigo-600 hover:text-indigo-700 text-sm font-medium transition-colors">View All</button>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {stats.recentSales.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-gray-500">No recent invoices</div>
            ) : (
              <div className="space-y-5">
                {stats.recentSales.map((sale, index) => (
                  <div key={sale._id} className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-bold text-gray-900 dark:text-white line-clamp-1 max-w-[150px]">
                        {sale.items[0]?.name || 'Retail Sale'} {sale.items.length > 1 && `+${sale.items.length - 1} more`}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        INV-{sale._id.slice(-4).toUpperCase()} • {new Date(sale.createdAt).toDateString() === new Date().toDateString() ? 'Today' : 'Yesterday'}, {formatTime(sale.createdAt)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-gray-900 dark:text-white">₹{sale.grandTotal.toFixed(0)}</p>
                      <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-emerald-100 text-emerald-700">
                        Paid
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}