import { createClient } from '@/lib/supabase/server';
import { auth } from '@clerk/nextjs/server';

/**
 * Syncs the current Clerk user to Supabase database
 * Call this in server components/actions when you need to ensure the user exists
 */
export async function syncUserToSupabase() {
  const { userId } = await auth();
  
  if (!userId) {
    throw new Error('Unauthorized');
  }

  const supabase = await createClient();

  // Check if user exists
  const { data: existingUser } = await supabase
    .from('users')
    .select('id')
    .eq('id', userId)
    .single();

  // If user doesn't exist, we can't create them without more info from Clerk
  // This will be handled in the middleware or sign-up completion
  if (!existingUser) {
    return null;
  }

  return existingUser;
}

/**
 * Creates or updates a user in Supabase
 * Call this after sign-up or when user data changes
 */
export async function upsertUserToSupabase(userData: {
  id: string;
  email: string;
  full_name?: string;
}) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('users')
    .upsert({
      id: userData.id,
      email: userData.email,
      full_name: userData.full_name || userData.email.split('@')[0],
      created_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    console.error('Error upserting user to Supabase:', error);
    throw error;
  }

  return data;
}
