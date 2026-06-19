import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Receipt, 
  Users, 
  BarChart3, 
  Settings,
  Store
} from 'lucide-react';
import { clsx } from 'clsx';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Billing (POS)', path: '/billing', icon: ShoppingCart },
  { name: 'Inventory', path: '/inventory', icon: Package },
  { name: 'Invoices', path: '/invoices', icon: Receipt },
  { name: 'Customers', path: '/customers', icon: Users },
  { name: 'Analytics', path: '/analytics', icon: BarChart3 },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="w-64 h-screen bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col transition-colors duration-200">
      {/* Brand Logo Area */}
      <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-gray-800">
        <Store className="h-6 w-6 text-brand-600 dark:text-brand-500" />
        <span className="ml-3 font-bold text-xl text-gray-900 dark:text-white tracking-tight">
          BizSaathi
        </span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => clsx(
                "flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors group",
                isActive 
                  ? "bg-brand-50 text-brand-600 dark:bg-brand-900/50 dark:text-brand-400" 
                  : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              )}
            >
              <Icon className="flex-shrink-0 h-5 w-5 mr-3" />
              {item.name}
            </NavLink>
          );
        })}
      </nav>
      
      {/* User Quick Info */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
        <div className="flex items-center">
          <div className="h-8 w-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-bold uppercase">
            {/* We will use a fallback '?' just in case the context is still loading */}
            {useAuth().user?.name?.charAt(0) || '?'}
          </div>
          <div className="ml-3 truncate">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {useAuth().user?.name || 'Loading...'}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
              {useAuth().user?.role?.toLowerCase() || 'User'}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}