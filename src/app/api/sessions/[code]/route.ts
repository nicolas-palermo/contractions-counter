import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;

  if (!code || code.length !== 6) {
    return NextResponse.json({ error: 'Invalid session code' }, { status: 400 });
  }

  const { data: session, error: sessionError } = await getSupabase()
    .from('sessions')
    .select('id, code, created_at')
    .eq('code', code)
    .single();

  if (sessionError || !session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  const { data: contractions } = await getSupabase()
    .from('contractions')
    .select('id, start_time, duration_ms')
    .eq('session_id', session.id)
    .order('start_time', { ascending: false });

  return NextResponse.json({ session, contractions: contractions ?? [] });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;

  if (!code || code.length !== 6) {
    return NextResponse.json({ error: 'Invalid session code' }, { status: 400 });
  }

  const { data: session } = await getSupabase()
    .from('sessions')
    .select('id')
    .eq('code', code)
    .single();

  if (!session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  const { data: deleted } = await getSupabase()
    .from('contractions')
    .delete()
    .eq('session_id', session.id)
    .select();

  return NextResponse.json({ reset: true, contractions_deleted: deleted?.length ?? 0 });
}
