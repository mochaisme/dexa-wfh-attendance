import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRole?: 'EMPLOYEE' | 'HRD_ADMIN';
}

export function ProtectedRoute({ children, allowedRole }: ProtectedRouteProps) {
  const { user, token } = useAuth();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    const fallback =
      user.role === 'HRD_ADMIN' ? '/hrd/employees' : '/attendance';
    return <Navigate to={fallback} replace />;
  }

  return <>{children}</>;
}
