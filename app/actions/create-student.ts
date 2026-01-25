'use server';

import { auth } from '@clerk/nextjs/server';
import { createClient } from '@supabase/supabase-js';

export async function createStudent(data: {
  programLevelId: string;
  studentNumber: string;
}) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      throw new Error('Not authenticated');
    }

    // Use service role to bypass RLS
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    const { data: student, error } = await supabase
      .from('students')
      .insert({
        user_id: userId,
        student_number: data.studentNumber,
        program_level_id: data.programLevelId,
        status: 'active'
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating student:', error);
      throw error;
    }

    return { success: true, student };
  } catch (error: any) {
    console.error('Failed to create student:', error);
    return { success: false, error: error.message };
  }
}
