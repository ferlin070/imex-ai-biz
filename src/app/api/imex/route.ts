import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { PROJECT_LIST } from '@/lib/constants';

function validateJuryToken(req: NextRequest): boolean {
  const authHeader = req.headers.get('Authorization');
  const token = process.env.JURY_ACCESS_TOKEN;
  if (!token) return true; // If no token configured, allow (dev mode compatibility)
  return authHeader === `Bearer ${token}`;
}

// GET: Ambil semua rekod
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('data_imex')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[GET /api/imex] Supabase error:', JSON.stringify(error));
      return NextResponse.json({ success: false, message: error.message, code: error.code }, { status: 500 });
    }
    return NextResponse.json({ success: true, data: data || [] });
  } catch (e: unknown) {
    const errorMsg = e instanceof Error ? e.message : 'Ralat tidak diketahui';
    console.error('[GET /api/imex] Exception:', errorMsg);
    return NextResponse.json({ success: false, message: errorMsg }, { status: 500 });
  }
}

// POST: Simpan rekod baru
export async function POST(req: NextRequest) {
  try {
    if (!validateJuryToken(req)) {
      return NextResponse.json({ success: false, message: 'Akses tidak dibenarkan (Unauthorized)' }, { status: 401 });
    }

    const payload = await req.json();
    
    // Validate required fields
    const { panel, tajuk_projek, nama_kumpulan } = payload;
    if (!panel || typeof panel !== 'string') {
      return NextResponse.json({ success: false, message: 'Panel tidak sah' }, { status: 400 });
    }
    if (!tajuk_projek || typeof tajuk_projek !== 'string') {
      return NextResponse.json({ success: false, message: 'Tajuk projek tidak sah' }, { status: 400 });
    }
    if (!PROJECT_LIST.includes(tajuk_projek)) {
      return NextResponse.json({ success: false, message: 'Tajuk projek tiada dalam senarai rasmi' }, { status: 400 });
    }

    // Validate and sanitize scores, recalculate totals
    const cleanedScores: Record<string, number> = {};
    let sumP = 0, sumS = 0, sumI = 0;

    for (let j = 1; j <= 19; j++) {
      const scoreKey = `p${j}`;
      const val = parseInt(payload[scoreKey] ?? 0, 10);
      if (isNaN(val) || val < 0 || val > 5) {
        return NextResponse.json({ success: false, message: `Skor ${scoreKey} mestilah antara 0 dan 5` }, { status: 400 });
      }
      cleanedScores[scoreKey] = val;
      sumP += val;
    }

    for (let j = 1; j <= 13; j++) {
      const scoreKey = `s${j}`;
      const val = parseInt(payload[scoreKey] ?? 0, 10);
      if (isNaN(val) || val < 0 || val > 5) {
        return NextResponse.json({ success: false, message: `Skor ${scoreKey} mestilah antara 0 dan 5` }, { status: 400 });
      }
      cleanedScores[scoreKey] = val;
      sumS += val;
    }

    for (let j = 1; j <= 12; j++) {
      const scoreKey = `i${j}`;
      const val = parseInt(payload[scoreKey] ?? 0, 10);
      if (isNaN(val) || val < 0 || val > 5) {
        return NextResponse.json({ success: false, message: `Skor ${scoreKey} mestilah antara 0 dan 5` }, { status: 400 });
      }
      cleanedScores[scoreKey] = val;
      sumI += val;
    }

    const total = sumP + sumS + sumI;
    const maxTotal = 220; // MAX_SCORES.keseluruhan
    const pct = parseFloat(((total / maxTotal) * 100).toFixed(2));

    const finalRecord = {
      panel,
      tajuk_projek,
      nama_kumpulan: nama_kumpulan || '-',
      ...cleanedScores,
      jumlah_persembahan: sumP,
      jumlah_semangat: sumS,
      jumlah_idea: sumI,
      jumlah_keseluruhan: total,
      peratus: pct,
      id: Date.now(),
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from('data_imex')
      .insert([finalRecord])
      .select()
      .single();

    if (error) {
      console.error('[POST /api/imex] Supabase error:', JSON.stringify(error));
      return NextResponse.json({ success: false, message: error.message }, { status: 400 });
    }
    return NextResponse.json({ success: true, data });
  } catch (e: unknown) {
    const errorMsg = e instanceof Error ? e.message : 'Ralat tidak diketahui';
    console.error('[POST /api/imex] Exception:', errorMsg);
    return NextResponse.json({ success: false, message: errorMsg }, { status: 500 });
  }
}

