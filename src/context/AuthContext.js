import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, requireSupabase, supabase } from '../lib/supabase';
import { friendlyError } from '../utils/errors';
import { useCartStore } from '../store/cartStore';

// Shared auth state (Context API).
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setInitializing(false);
      return undefined;
    }
    // Load the saved session from device storage.
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))
      .catch(() => setSession(null))
      .finally(() => setInitializing(false));

    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email, password) => {
    const { error } = await requireSupabase().auth.signInWithPassword({ email, password });
    if (error) throw new Error(friendlyError(error));
  }, []);

  const signUp = useCallback(async (name, email, password) => {
    const { data, error } = await requireSupabase().auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    if (error) throw new Error(friendlyError(error));
    // If "Confirm email" is on in Supabase, there is no session until the email is confirmed.
    return { needsConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    useCartStore.getState().clear();
    const { error } = await requireSupabase().auth.signOut();
    if (error) throw new Error(friendlyError(error));
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      initializing,
      isConfigured: isSupabaseConfigured,
      signIn,
      signUp,
      signOut,
    }),
    [session, initializing, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
