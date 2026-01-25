'use client';

import { createBrowserClient } from '@supabase/ssr';
import { useAuth } from '@clerk/nextjs';
import { useMemo } from 'react';

/**
 * Create a basic Supabase client for Client Components (without Clerk auth)
 * Use useSupabaseClient() instead for authenticated requests
 */
export function createSupabaseBrowserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

/**
 * Custom hook to create a Supabase client with Clerk authentication
 * This client automatically includes the Clerk session token in the Authorization header
 * Use this in client components that need to make authenticated requests
 */
export function useSupabaseClient() {
  const { getToken } = useAuth();

  return useMemo(() => {
    return createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: {
            get Authorization() {
              // Use Clerk's native Supabase integration (no template needed)
              return getToken().then(token => token ? `Bearer ${token}` : '');
            },
          },
        },
      }
    );
  }, [getToken]);
}
