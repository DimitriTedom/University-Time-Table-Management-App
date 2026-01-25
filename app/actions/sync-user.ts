'use server';

import { auth, currentUser } from '@clerk/nextjs/server';
import { createClient } from '@supabase/supabase-js';

export async function syncUserToSupabase() {
  const { userId } = await auth();
  
  if (!userId) {
    return { success: false, error: 'Not authenticated' };
  }

  // Use service role client to bypass RLS for user creation
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!serviceRoleKey) {
    return { success: false, error: 'Service role key not configured' };
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      }
    }
  );

  // Check if user already exists
  const { data: existingUser } = await supabase
    .from('users')
    .select('id')
    .eq('id', userId)
    .maybeSingle();

  if (existingUser) {
    return { success: true, message: 'User already exists' };
  }

  // Get user data from Clerk
  const user = await currentUser();
  
  if (!user) {
    return { success: false, error: 'User not found in Clerk' };
  }

  const userData = {
    id: userId,
    email: user.emailAddresses[0]?.emailAddress || '',
    full_name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || 'User',
    role: 'student' as const,
  };

  // Insert user into Supabase (using service role bypasses RLS)
  const { data, error } = await supabase
    .from('users')
    .insert(userData)
    .select();

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, message: 'User synced successfully', data };
}
