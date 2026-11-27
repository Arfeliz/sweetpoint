import { useEffect, useState } from 'react';
import { fetchCatalog } from '../services/catalog.service.ts';
import type { CatalogData } from '../types/index.ts';

export type CatalogState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: CatalogData };

export function useCatalog(): { state: CatalogState; reload: () => void } {
  const [state, setState] = useState<CatalogState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });

    fetchCatalog()
      .then((data) => {
        if (!cancelled) setState({ status: 'success', data });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message = error instanceof Error ? error.message : 'Error desconocido al cargar el catálogo.';
        setState({ status: 'error', message });
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return { state, reload: () => setAttempt((n) => n + 1) };
}
