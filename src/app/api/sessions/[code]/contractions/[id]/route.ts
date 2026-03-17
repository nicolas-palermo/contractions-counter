import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ code: string; id: string }> },
) {
  const { code, id } = await params;

  const { data: session } = await getSupabase()
    .from('sessions')
    .select('id')
    .eq('code', code)
    .single();

  if (!session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  const { data: contraction } = await getSupabase()
    .from('contractions')
    .delete()
    .eq('id', id)
    .eq('session_id', session.id)
    .select()
    .single();

  if (!contraction) {
    return NextResponse.json({ error: 'Contraction not found' }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
