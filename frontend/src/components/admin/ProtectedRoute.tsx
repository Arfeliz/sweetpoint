import { type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import type { AdminAuthState } from '../../hooks/index.ts';

interface ProtectedRouteProps {
  auth: AdminAuthState;
  children: ReactNode;
}

export function ProtectedRoute({ auth, children }: ProtectedRouteProps) {
  if (auth.loading) {
    return (
      <main className="admin-auth-shell">
        <div className="admin-card admin-card--centered">
          <p className="admin-muted">Verificando sesión de administrador...</p>
        </div>
      </main>
    );
  }

  if (auth.session === null) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}
