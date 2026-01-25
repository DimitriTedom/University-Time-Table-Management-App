'use client';

import { createSupabaseBrowserClient } from './client';
import { useEffect, useState } from 'react';
import type { SupabaseClient, User } from '@supabase/supabase-js';

/**
 * Hook to get Supabase client for Client Components
 */
export function useSupabase() {
  const [supabase] = useState(() => createSupabaseBrowserClient());
  return supabase;
}

/**
 * Hook to get the current authenticated user
 */
export function useUser() {
  const supabase = useSupabase();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log(session)
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  return { user, loading };
}
