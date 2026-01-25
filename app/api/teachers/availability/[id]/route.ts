import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();

    // Get teacher availability using the database function
    const { data, error } = await supabase.rpc('get_teacher_availability', {
      p_teacher_id: params.id,
    });

    if (error) throw error;

    return NextResponse.json({ availability: data || [] });
  } catch (error) {
    console.error('Error fetching teacher availability:', error);
    return NextResponse.json(
      { error: 'Failed to fetch teacher availability' },
      { status: 500 }
    );
  }
}
