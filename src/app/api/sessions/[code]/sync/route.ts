import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;

  if (!code || code.length !== 6) {
    return NextResponse.json({ error: 'Invalid session code' }, { status: 400 });
  }

  const { data: session } = await getSupabase()
    .from('sessions')
    .select('id, updated_at')
    .eq('code', code)
    .single();

  if (!session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  try {
    const body = await request.json();
    const { contractions } = body;

    if (!Array.isArray(contractions) || contractions.length > 1000) {
      return NextResponse.json(
        { error: 'Invalid contractions array (max 1000)' },
        { status: 400 },
      );
    }

    // Validate each contraction
    for (const c of contractions) {
      if (
        !c.id ||
        typeof c.start_time !== 'number' ||
        c.start_time <= 0 ||
        typeof c.duration_ms !== 'number' ||
        c.duration_ms < 0
      ) {
        return NextResponse.json({ error: 'Invalid contraction data' }, { status: 400 });
      }
    }

    if (contractions.length > 0) {
      const rows = contractions.map((c: { id: string; start_time: number; duration_ms: number }) => ({
        id: c.id,
        session_id: session.id,
        start_time: c.start_time,
        duration_ms: c.duration_ms,
      }));

      const { error } = await getSupabase().from('contractions').upsert(rows, { onConflict: 'id' });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
    }

    // Refresh updated_at
    const { data: updatedSession } = await getSupabase()
      .from('sessions')
      .select('updated_at')
      .eq('id', session.id)
      .single();

    return NextResponse.json({
      synced: contractions.length,
      session_updated_at: updatedSession?.updated_at ?? session.updated_at,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
