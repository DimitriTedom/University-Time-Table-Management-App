import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    
    const table = searchParams.get('table');
    const action = searchParams.get('action');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    let query = supabase
      .from('audit_logs')
      .select('*, user:users(full_name, email)')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (table) {
      query = query.eq('table_name', table);
    }

    if (action) {
      query = query.eq('action', action);
    }

    const { data, error, count } = await query;

    if (error) throw error;

    return NextResponse.json({ 
      logs: data || [], 
      total: count,
      limit,
      offset 
    });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch audit logs' },
      { status: 500 }
    );
  }
}
