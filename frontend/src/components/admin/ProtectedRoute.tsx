import { useEffect, type ReactNode } from 'react';
import type { AdminAuthState } from '../../hooks/index.ts';

interface ProtectedRouteProps {
  auth: AdminAuthState;
  onRedirectToLogin: () => void;
  children: ReactNode;
}

export function ProtectedRoute({ auth, onRedirectToLogin, children }: ProtectedRouteProps) {
  useEffect(() => {
    if (!auth.loading && auth.session === null) {
      onRedirectToLogin();
    }
  }, [auth.loading, auth.session, onRedirectToLogin]);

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
    return null;
  }

  return <>{children}</>;
}
