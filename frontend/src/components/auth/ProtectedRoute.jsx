import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore.js';
import { ProfileSkeleton } from '../ui/Skeleton.jsx';

export default function ProtectedRoute({
  children,
  allowedRoles = null,
  redirectTo = '/account',
}) {
  const { user, isInitialized, isLoading } = useAuthStore();
  const location = useLocation();

  if (!isInitialized || isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ProfileSkeleton />
      </div>
    );
  }

  if (!user) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
