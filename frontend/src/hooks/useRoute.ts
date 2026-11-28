import { useCallback, useEffect, useState } from 'react';

const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '');

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

function getAppPath(pathname: string): string {
  const normalized = normalizePath(pathname);
  if (BASE_PATH && (normalized === BASE_PATH || normalized.startsWith(`${BASE_PATH}/`))) {
    return normalizePath(normalized.slice(BASE_PATH.length) || '/');
  }
  return normalized;
}

export function useRoute() {
  const [pathname, setPathname] = useState<string>(() => getAppPath(window.location.pathname));

  useEffect(() => {
    const handlePopState = () => {
      setPathname(getAppPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((nextPath: string, options?: { replace?: boolean }) => {
    const normalized = normalizePath(nextPath);
    if (getAppPath(window.location.pathname) === normalized) return;
    const urlPath = `${BASE_PATH}${normalized === '/' ? '' : normalized}` || '/';
    if (options?.replace === true) {
      window.history.replaceState(null, '', urlPath);
    } else {
      window.history.pushState(null, '', urlPath);
    }
    setPathname(normalized);
  }, []);

  return { pathname, navigate };
}
