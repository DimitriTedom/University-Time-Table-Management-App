import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();
    const body = await request.json();
    const { status, notes } = body;

    const { data, error } = await supabase
      .from('conflicts')
      .update({
        status,
        notes,
        resolved_at: status === 'resolved' ? new Date().toISOString() : null,
      })
      .eq('id', params.id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ conflict: data });
  } catch (error) {
    console.error('Error updating conflict:', error);
    return NextResponse.json(
      { error: 'Failed to update conflict' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient();

    const { error } = await supabase
      .from('conflicts')
      .delete()
      .eq('id', params.id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting conflict:', error);
    return NextResponse.json(
      { error: 'Failed to delete conflict' },
      { status: 500 }
    );
  }
}
