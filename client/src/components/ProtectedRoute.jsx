import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { user } = useAuth();

  // If no user is found in context, boot them to the login screen
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}