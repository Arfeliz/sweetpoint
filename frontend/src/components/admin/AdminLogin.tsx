import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import type { AdminAuthState } from '../../hooks/index.ts';
import { SweetPointLogo } from '../SweetPointLogo.tsx';

interface AdminLoginProps {
  auth: AdminAuthState;
}

export function AdminLogin({ auth }: AdminLoginProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!auth.loading && auth.session !== null) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);
    try {
      await auth.signIn(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : 'No se pudo iniciar sesión. Intenta de nuevo.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="admin-auth-shell">
      <section className="admin-card admin-login-card" aria-labelledby="admin-login-title">
        <div className="admin-login-card__brand">
          <SweetPointLogo size="sm" />
          <h1 id="admin-login-title" className="admin-title">
            Panel Administrativo
          </h1>
          <p className="admin-muted">
            Inicia sesión con tu cuenta de administrador de Sweet Point.
          </p>
        </div>

        {!auth.configured && (
          <p className="admin-alert admin-alert--warning" role="alert">
            Supabase no está configurado en <code>frontend/.env</code>. Agrega{' '}
            <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code> para iniciar sesión.
          </p>
        )}

        {errorMessage !== null && (
          <p className="admin-alert admin-alert--error" role="alert">
            {errorMessage}
          </p>
        )}

        <form className="admin-form" onSubmit={(event) => void handleSubmit(event)}>
          <label className="field">
            <span className="field__label">Correo electrónico</span>
            <input
              type="email"
              className="field__input"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@sweetpoint.com"
              autoComplete="email"
              required
              disabled={!auth.configured || submitting}
            />
          </label>

          <div className="field">
            <label className="field__label" htmlFor="admin-password">
              Contraseña
            </label>
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              className="field__input"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
              disabled={!auth.configured || submitting}
            />
            <label className="switch-row">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) => setShowPassword(event.target.checked)}
                aria-controls="admin-password"
                disabled={!auth.configured || submitting}
              />
              <span>Mostrar contraseña</span>
            </label>
          </div>

          <button
            type="submit"
            className="btn btn--primary btn--block btn--lg"
            disabled={!auth.configured || submitting}
          >
            {submitting ? 'Ingresando...' : 'Iniciar sesión'}
          </button>
        </form>

        <div className="admin-login-card__footer">
          <button type="button" className="btn btn--soft btn--block" onClick={() => navigate('/')}>
            ← Volver al catálogo público
          </button>
        </div>
      </section>
    </main>
  );
}
