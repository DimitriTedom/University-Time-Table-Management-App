import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const supabase = await createClient();

    // Call the conflict detection function
    const { data: conflicts, error } = await supabase.rpc('detect_timetable_conflicts');

    if (error) throw error;

    return NextResponse.json({ conflicts: conflicts || [] });
  } catch (error) {
    console.error('Error detecting conflicts:', error);
    return NextResponse.json(
      { error: 'Failed to detect conflicts' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();
    const { entry1_id, entry2_id, conflict_type, notes } = body;

    // Record the conflict
    const { data, error } = await supabase
      .from('conflicts')
      .insert({
        entry1_id,
        entry2_id,
        conflict_type,
        notes,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ conflict: data });
  } catch (error) {
    console.error('Error recording conflict:', error);
    return NextResponse.json(
      { error: 'Failed to record conflict' },
      { status: 500 }
    );
  }
}
