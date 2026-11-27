import type { Session } from '@supabase/supabase-js';
import { useCallback, useEffect, useState } from 'react';
import {
  getCurrentSession,
  isAdminUser,
  signInWithEmail,
  signOutAdmin,
  subscribeAuthState,
} from '../services/admin.service.ts';
import { isSupabaseConfigured } from '../services/env.ts';

export interface AdminAuthState {
  loading: boolean;
  configured: boolean;
  session: Session | null;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export function useAdminAuth(): AdminAuthState {
  const configured = isSupabaseConfigured();
  const [loading, setLoading] = useState<boolean>(configured);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    if (!configured) return;

    let active = true;
    getCurrentSession()
      .then((initialSession) => {
        if (active) {
          setSession(initialSession);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setSession(null);
          setLoading(false);
        }
      });

    const unsubscribe = subscribeAuthState((_event, nextSession) => {
      if (active) {
        setSession(nextSession);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [configured]);

  const signIn = useCallback(async (email: string, password: string) => {
    const nextSession = await signInWithEmail(email, password);
    setSession(nextSession);
  }, []);

  const signOut = useCallback(async () => {
    await signOutAdmin();
    setSession(null);
  }, []);

  return {
    loading,
    configured,
    session,
    isAdmin: isAdminUser(session?.user),
    signIn,
    signOut,
  };
}
