'use client';

import { useState } from 'react';
import { useImexData } from '@/hooks/useImexData';
import { MAX_SCORES } from '@/lib/constants';
import { Brain, Sparkles, Printer, Copy, Check, ChevronDown, RefreshCw, AlertCircle, TrendingUp, Info } from 'lucide-react';
import Swal from 'sweetalert2';

interface AIReportData {
  ringkasan: string;
  swot: {
    kekuatan: string;
    kelemahan: string;
    peluang: string;
    ancaman: string;
  };
  saranan: Array<{
    aspek: string;
    huraian: string;
  }>;
  elevatorPitch: string;
}

export default function AIAnalyzerPage() {
  const { data: allData = [] } = useImexData();
  const [selectedTitle, setSelectedTitle] = useState('');
  const [report, setReport] = useState<AIReportData | null>(null);
  const [engine, setEngine] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'swot' | 'strategy' | 'pitch'>('swot');
  const [copied, setCopied] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  // Group data by project title
  const groupMap: Record<string, { tajuk: string; sumPersembahan: number; sumSemangat: number; sumIdea: number; sumTotal: number; count: number }> = {};
  for (const item of allData) {
    const key = (item.tajuk_projek || '').toUpperCase().trim();
    if (!key) continue;
    if (!groupMap[key]) {
      groupMap[key] = { tajuk: item.tajuk_projek, sumPersembahan: 0, sumSemangat: 0, sumIdea: 0, sumTotal: 0, count: 0 };
    }
    groupMap[key].sumPersembahan += item.jumlah_persembahan || 0;
    groupMap[key].sumSemangat += item.jumlah_semangat || 0;
    groupMap[key].sumIdea += item.jumlah_idea || 0;
    groupMap[key].sumTotal += item.jumlah_keseluruhan || 0;
    groupMap[key].count += 1;
  }

  const projects = Object.values(groupMap).map(g => {
    const count = g.count;
    const avgPersembahan = g.sumPersembahan / count;
    const avgSemangat = g.sumSemangat / count;
    const avgIdea = g.sumIdea / count;
    const avgTotal = g.sumTotal / count;
    return {
      tajuk: g.tajuk,
      avgPersembahan,
      avgSemangat,
      avgIdea,
      avgTotal,
      avgPeratus: (avgTotal / MAX_SCORES.keseluruhan) * 100,
      count
    };
  }).sort((a, b) => a.tajuk.localeCompare(b.tajuk));

  const selectedProj = projects.find(p => p.tajuk === selectedTitle);

  // Feasibility score is C (Idea Boleh Dipasarkan) percentage
  const feasibilityScore = selectedProj ? (selectedProj.avgIdea / MAX_SCORES.idea) * 100 : 0;
  const feasibilityLabel = feasibilityScore >= 80 ? 'Sangat Berpotensi' : feasibilityScore >= 60 ? 'Layak Komersial' : feasibilityScore >= 40 ? 'Perlu Bimbingan' : 'Tahap Awal';
  const feasibilityColor = feasibilityScore >= 80 ? '#10b981' : feasibilityScore >= 60 ? '#3b82f6' : feasibilityScore >= 40 ? '#f59e0b' : '#ef4444';

  const steps = [
    'Membaca purata markah penilaian juri...',
    'Menilai elemen "Idea Boleh Dipasarkan" (commercial potential)...',
    'Menjana analisis SWOT perniagaan usahawan...',
    'Merumuskan pelan tindakan pengkomersialan...',
    'Menulis skrip elevator pitching 60-saat untuk pelabur...'
  ];

  async function handleGenerate() {
    if (!selectedProj) return;
    setIsGenerating(true);
    setReport(null);
    setLoadingStep(0);

    // Simulate stepping through progress for awesome UX
    const interval = setInterval(() => {
      setLoadingStep(prev => {
        if (prev < steps.length - 1) return prev + 1;
        clearInterval(interval);
        return prev;
      });
    }, 1200);

    try {
      const res = await fetch('/api/ai-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tajuk: selectedProj.tajuk,
          scorePersembahan: Math.round(selectedProj.avgPersembahan),
          scoreSemangat: Math.round(selectedProj.avgSemangat),
          scoreIdea: Math.round(selectedProj.avgIdea),
          maxPersembahan: MAX_SCORES.persembahan,
          maxSemangat: MAX_SCORES.semangat,
          maxIdea: MAX_SCORES.idea,
          scoreTotal: Math.round(selectedProj.avgTotal),
          maxTotal: MAX_SCORES.keseluruhan,
          peratus: parseFloat(selectedProj.avgPeratus.toFixed(2))
        })
      });

      const json = await res.json();
      clearInterval(interval);

      if (json.success) {
        setReport(json.data);
        setEngine(json.engine);
        // Show success notification toast
        Swal.fire({
          icon: 'success',
          title: 'Analisis AI Sedia!',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000,
          background: '#13131a',
          color: '#f0f0f4'
        });
      } else {
        throw new Error(json.message);
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Ralat tidak diketahui';
      clearInterval(interval);
      Swal.fire({
        icon: 'error',
        title: 'Penjanaan Gagal',
        text: errorMsg,
        background: '#13131a',
        color: '#f0f0f4',
        confirmButtonColor: '#8b5cf6'
      });
    } finally {
      setIsGenerating(false);
    }
  }

  function copyPitch() {
    if (!report?.elevatorPitch) return;
    navigator.clipboard.writeText(report.elevatorPitch);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="page-content fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Printable Report Header Only Visible on Print */}
      <div className="print-only" style={{ display: 'none' }}>
        <div style={{ textAlign: 'center', marginBottom: 24, borderBottom: '2px solid #333', paddingBottom: 16 }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, textTransform: 'uppercase' }}>Laporan Analisis Perniagaan & Komersialan AI</h1>
          <p style={{ fontSize: 14, color: '#555', marginTop: 4 }}>Dikuasakan oleh IMEX AI-Biz • Penilaian & Pemerkasaan Usahawan TVET</p>
        </div>
        <div style={{ marginBottom: 20 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              <tr>
                <td style={{ padding: '8px 0', fontWeight: 'bold', width: '30%' }}>Tajuk Inovasi:</td>
                <td style={{ padding: '8px 0' }}>{selectedProj?.tajuk}</td>
              </tr>
              <tr>
                <td style={{ padding: '8px 0', fontWeight: 'bold' }}>Indeks Kebolehsanaan:</td>
                <td style={{ padding: '8px 0', color: feasibilityColor, fontWeight: 'bold' }}>{feasibilityScore.toFixed(1)}% ({feasibilityLabel})</td>
              </tr>
              <tr>
                <td style={{ padding: '8px 0', fontWeight: 'bold' }}>Purata Markah Juri:</td>
                <td style={{ padding: '8px 0' }}>
                  Persembahan: {selectedProj?.avgPersembahan.toFixed(1)}/{MAX_SCORES.persembahan} | 
                  Semangat: {selectedProj?.avgSemangat.toFixed(1)}/{MAX_SCORES.semangat} | 
                  Idea Niaga: {selectedProj?.avgIdea.toFixed(1)}/{MAX_SCORES.idea} | 
                  Keseluruhan: {selectedProj?.avgTotal.toFixed(1)}/{MAX_SCORES.keseluruhan} ({selectedProj?.avgPeratus.toFixed(1)}%)
                </td>
              </tr>
              <tr>
                <td style={{ padding: '8px 0', fontWeight: 'bold' }}>Bilangan Penilai:</td>
                <td style={{ padding: '8px 0' }}>{selectedProj?.count} Panel Juri</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Main Glass Header Card */}
      <div className="glass-card no-print" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--primary-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
          <Brain size={26} style={{ color: 'var(--primary)' }} />
        </div>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontWeight: 800, fontSize: 18 }}>Penganalisis Perniagaan & Komersialan AI</h1>
          <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 3 }}>
            Transformasi projek inovasi TVET kepada rancangan perniagaan usahawan yang berdaya saing secara automatik dipacu kecerdasan buatan.
          </p>
        </div>
      </div>

      {/* Selector and Core Project Metric Section */}
      <div className="grid no-print" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20 }}>
        {/* Selector card */}
        <div className="glass-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16, height: 'fit-content' }}>
          <h2 style={{ fontSize: 14, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--muted)' }}>Pilih Inovasi</h2>
          
          <div style={{ position: 'relative' }}>
            <select
              value={selectedTitle}
              onChange={e => { setSelectedTitle(e.target.value); setReport(null); }}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '10px',
                border: '1px solid var(--border)',
                background: 'var(--bg3)',
                color: '#fff',
                fontSize: '14px',
                appearance: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="">— Pilih Inovasi —</option>
              {projects.map(p => (
                <option key={p.tajuk} value={p.tajuk}>
                  {p.tajuk.length > 30 ? p.tajuk.substring(0, 30) + '...' : p.tajuk} ({p.avgPeratus.toFixed(0)}%)
                </option>
              ))}
            </select>
            <ChevronDown size={18} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--muted)' }} />
          </div>

          {selectedProj && (
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '12px', borderRadius: 10 }}
            >
              {isGenerating ? <RefreshCw size={16} className="animate-spin" /> : <Sparkles size={16} />}
              <span>{isGenerating ? 'Menganalisis...' : 'Jana Analisis AI'}</span>
            </button>
          )}

          {!selectedProj && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: 10, border: '1px solid var(--border)' }}>
              <Info size={16} style={{ color: 'var(--muted)', flexShrink: 0 }} />
              <p style={{ fontSize: 11, color: 'var(--muted)', lineHeight: 1.4 }}>
                Sila pilih projek di atas untuk melihat ringkasan pemarkahan juri dan memulakan analisis perniagaan.
              </p>
            </div>
          )}
        </div>

        {/* Selected Project Metrics dashboard */}
        <div className="glass-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {selectedProj ? (
            <>
              <div>
                <span className="badge badge-blue" style={{ marginBottom: 6, display: 'inline-block' }}>Purata Dinilai: {selectedProj.count} Juri</span>
                <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff', lineHeight: 1.3 }}>{selectedProj.tajuk}</h2>
              </div>

              {/* Progress bars Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border)', borderRadius: 12, padding: 12 }}>
                  <p style={{ fontSize: 10, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase' }}>Presentation</p>
                  <p style={{ fontSize: 18, fontWeight: 800, marginTop: 4, color: 'var(--primary)' }}>
                    {selectedProj.avgPersembahan.toFixed(1)} <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--muted)' }}>/{MAX_SCORES.persembahan}</span>
                  </p>
                  <div className="progress-track" style={{ marginTop: 6, height: 4 }}>
                    <div className="progress-fill" style={{ width: `${(selectedProj.avgPersembahan / MAX_SCORES.persembahan) * 100}%` }} />
                  </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border)', borderRadius: 12, padding: 12 }}>
                  <p style={{ fontSize: 10, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase' }}>Teamwork / Spirit</p>
                  <p style={{ fontSize: 18, fontWeight: 800, marginTop: 4, color: '#3b82f6' }}>
                    {selectedProj.avgSemangat.toFixed(1)} <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--muted)' }}>/{MAX_SCORES.semangat}</span>
                  </p>
                  <div className="progress-track" style={{ marginTop: 6, height: 4 }}>
                    <div className="progress-fill" style={{ width: `${(selectedProj.avgSemangat / MAX_SCORES.semangat) * 100}%`, background: '#3b82f6' }} />
                  </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border)', borderRadius: 12, padding: 12 }}>
                  <p style={{ fontSize: 10, color: 'var(--muted)', fontWeight: 600, textTransform: 'uppercase' }}>Market Potential</p>
                  <p style={{ fontSize: 18, fontWeight: 800, marginTop: 4, color: '#10b981' }}>
                    {selectedProj.avgIdea.toFixed(1)} <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--muted)' }}>/{MAX_SCORES.idea}</span>
                  </p>
                  <div className="progress-track" style={{ marginTop: 6, height: 4 }}>
                    <div className="progress-fill" style={{ width: `${(selectedProj.avgIdea / MAX_SCORES.idea) * 100}%`, background: '#10b981' }} />
                  </div>
                </div>
              </div>

              {/* Feasibility Indicator */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2px solid ${feasibilityColor}` }}>
                  <TrendingUp size={20} style={{ color: feasibilityColor }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <p style={{ fontSize: 13, fontWeight: 700, color: feasibilityColor }}>{feasibilityLabel}</p>
                    <p style={{ fontSize: 15, fontWeight: 800 }}>{feasibilityScore.toFixed(0)}%</p>
                  </div>
                  <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>Indeks Kebolehsanaan Perniagaan (Komersial) berasaskan kriteria potensi pasaran juri.</p>
                </div>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: 180, gap: 12, color: 'var(--muted)' }}>
              <span style={{ fontSize: 44 }}>📊</span>
              <p style={{ fontWeight: 600, fontSize: 14 }}>Sila pilih projek inovasi untuk melihat prestasi data juri.</p>
            </div>
          )}
        </div>
      </div>

      {/* Generator Loading Animation Workspace */}
      {isGenerating && (
        <div className="glass-card no-print" style={{ padding: '40px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
          <div style={{ position: 'relative', width: 64, height: 64 }}>
            <div style={{ width: '100%', height: '100%', borderRadius: '50%', border: '4px solid rgba(139,92,246,0.1)', borderTopColor: 'var(--primary)', animation: 'spin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite' }} />
            <Sparkles size={24} style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate/(-50%, -50%)', color: 'var(--primary)', animation: 'pulse 1.5s infinite' }} />
          </div>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>Enjin AI sedang memproses analisis perniagaan...</h3>
            <p style={{ color: 'var(--primary)', fontSize: 13, fontWeight: 600, marginTop: 8, transition: 'all 0.3s' }}>
              {steps[loadingStep]}
            </p>
          </div>
          <style>{`
            @keyframes spin { to { transform: rotate(360deg); } }
            @keyframes pulse { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
          `}</style>
        </div>
      )}

      {/* Report results view */}
      {report && !isGenerating && (
        <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Action header */}
          <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="badge badge-green" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)', color: '#10b981', padding: '6px 12px' }}>
                Enjin: {engine}
              </span>
            </div>
            <button onClick={handlePrint} className="btn-primary" style={{ padding: '8px 16px', fontSize: 13 }}>
              <Printer size={15} />
              <span>Cetak Laporan AI (PDF)</span>
            </button>
          </div>

          {/* Executive Summary block */}
          <div className="glass-card" style={{ padding: '24px 20px', borderLeft: '4px solid var(--primary)' }}>
            <h3 style={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--primary)', marginBottom: 8 }}>Ringkasan Eksekutif AI</h3>
            <p style={{ fontSize: 14, color: '#f0f0f4', lineHeight: 1.6, fontWeight: 500 }}>
              {report.ringkasan}
            </p>
          </div>

          {/* Result Tabs Selector */}
          <div className="tabs-container no-print" style={{ display: 'flex', gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 1 }}>
            {[
              { id: 'swot', label: 'Analisis SWOT Perniagaan' },
              { id: 'strategy', label: 'Cadangan Pengkomersialan' },
              { id: 'pitch', label: 'Investor Pitch (60 Saat)' }
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as 'swot' | 'strategy' | 'pitch')}
                style={{
                  padding: '10px 16px',
                  background: 'transparent',
                  border: 'none',
                  color: activeTab === t.id ? '#fff' : 'var(--muted)',
                  fontSize: 13,
                  fontWeight: 600,
                  position: 'relative',
                  cursor: 'pointer',
                  transition: 'color 0.2s'
                }}
              >
                {t.label}
                {activeTab === t.id && (
                  <div style={{ position: 'absolute', bottom: -1, left: 0, right: 0, height: 2, background: 'var(--primary)' }} />
                )}
              </button>
            ))}
          </div>

          {/* Tab 1: SWOT Matrix */}
          {activeTab === 'swot' && (
            <div className="grid-swot" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
              <div className="glass-card" style={{ padding: 18, borderColor: 'rgba(16,185,129,0.25)', background: 'rgba(16,185,129,0.01)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: 18 }}>💪</span>
                  <h3 style={{ fontSize: 13, fontWeight: 800, textTransform: 'uppercase', color: '#10b981' }}>Kekuatan (Strengths)</h3>
                </div>
                <p style={{ fontSize: 13, color: '#e2e8f0', lineHeight: 1.5 }}>{report.swot.kekuatan}</p>
              </div>

              <div className="glass-card" style={{ padding: 18, borderColor: 'rgba(239,68,68,0.25)', background: 'rgba(239,68,68,0.01)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: 18 }}>⚠️</span>
                  <h3 style={{ fontSize: 13, fontWeight: 800, textTransform: 'uppercase', color: '#ef4444' }}>Kelemahan (Weaknesses)</h3>
                </div>
                <p style={{ fontSize: 13, color: '#e2e8f0', lineHeight: 1.5 }}>{report.swot.kelemahan}</p>
              </div>

              <div className="glass-card" style={{ padding: 18, borderColor: 'rgba(59,130,246,0.25)', background: 'rgba(59,130,246,0.01)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: 18 }}>🚀</span>
                  <h3 style={{ fontSize: 13, fontWeight: 800, textTransform: 'uppercase', color: '#3b82f6' }}>Peluang (Opportunities)</h3>
                </div>
                <p style={{ fontSize: 13, color: '#e2e8f0', lineHeight: 1.5 }}>{report.swot.peluang}</p>
              </div>

              <div className="glass-card" style={{ padding: 18, borderColor: 'rgba(245,158,11,0.25)', background: 'rgba(245,158,11,0.01)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: 18 }}>🛡️</span>
                  <h3 style={{ fontSize: 13, fontWeight: 800, textTransform: 'uppercase', color: '#f59e0b' }}>Ancaman (Threats)</h3>
                </div>
                <p style={{ fontSize: 13, color: '#e2e8f0', lineHeight: 1.5 }}>{report.swot.ancaman}</p>
              </div>
            </div>
          )}

          {/* Tab 2: Commercialization Strategy */}
          {activeTab === 'strategy' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {report.saranan.map((item, idx) => (
                <div key={idx} className="glass-card" style={{ padding: '16px 20px', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: 'var(--primary-glow)', color: 'var(--primary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: 13, flexShrink: 0
                  }}>
                    {idx + 1}
                  </div>
                  <div>
                    <span className="badge" style={{
                      background: 'rgba(139,92,246,0.1)', color: '#c084fc',
                      textTransform: 'uppercase', fontSize: 10, fontWeight: 800, marginBottom: 4, display: 'inline-block'
                    }}>
                      Aspek: {item.aspek}
                    </span>
                    <p style={{ fontSize: 13, color: '#f0f0f4', lineHeight: 1.5, marginTop: 4 }}>
                      {item.huraian}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab 3: Investor Elevator Pitch */}
          {activeTab === 'pitch' && (
            <div className="glass-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Elevator Pitch Skrip (60 Saat)</h3>
                <button
                  onClick={copyPitch}
                  className="btn-ghost no-print"
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', fontSize: 12, borderRadius: 6 }}
                >
                  {copied ? <Check size={14} style={{ color: '#10b981' }} /> : <Copy size={14} />}
                  <span>{copied ? 'Disalin!' : 'Salin Skrip'}</span>
                </button>
              </div>

              <div style={{
                background: 'var(--bg3)', border: '1px solid var(--border)',
                borderRadius: 10, padding: 16, fontSize: 14, color: '#e2e8f0',
                lineHeight: 1.6, fontStyle: 'italic', position: 'relative'
              }}>
                <span style={{ position: 'absolute', top: 4, left: 10, fontSize: 36, opacity: 0.1, pointerEvents: 'none' }}>“</span>
                <p style={{ textIndent: 12 }}>{report.elevatorPitch}</p>
                <span style={{ position: 'absolute', bottom: -12, right: 10, fontSize: 36, opacity: 0.1, pointerEvents: 'none' }}>”</span>
              </div>
            </div>
          )}

          {/* PRINT-ONLY SECTION (Only rendered during print) */}
          <div className="print-only" style={{ display: 'none', flexDirection: 'column', gap: 24, marginTop: 20 }}>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 'bold', borderBottom: '1px solid #333', paddingBottom: 6, marginBottom: 10 }}>1. Ringkasan Eksekutif</h2>
              <p style={{ fontSize: 12, lineHeight: 1.5 }}>{report.ringkasan}</p>
            </div>

            <div>
              <h2 style={{ fontSize: 16, fontWeight: 'bold', borderBottom: '1px solid #333', paddingBottom: 6, marginBottom: 10 }}>2. Analisis SWOT Perniagaan</h2>
              <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 8 }}>
                <tbody>
                  <tr>
                    <td style={{ border: '1px solid #ddd', padding: 10, width: '50%', verticalAlign: 'top' }}>
                      <strong style={{ color: '#0f766e', fontSize: 12 }}>KEKUATAN (STRENGTHS)</strong>
                      <p style={{ fontSize: 11, marginTop: 4, lineHeight: 1.4 }}>{report.swot.kekuatan}</p>
                    </td>
                    <td style={{ border: '1px solid #ddd', padding: 10, width: '50%', verticalAlign: 'top' }}>
                      <strong style={{ color: '#be123c', fontSize: 12 }}>KELEMAHAN (WEAKNESSES)</strong>
                      <p style={{ fontSize: 11, marginTop: 4, lineHeight: 1.4 }}>{report.swot.kelemahan}</p>
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: '1px solid #ddd', padding: 10, verticalAlign: 'top' }}>
                      <strong style={{ color: '#1d4ed8', fontSize: 12 }}>PELUANG (OPPORTUNITIES)</strong>
                      <p style={{ fontSize: 11, marginTop: 4, lineHeight: 1.4 }}>{report.swot.peluang}</p>
                    </td>
                    <td style={{ border: '1px solid #ddd', padding: 10, verticalAlign: 'top' }}>
                      <strong style={{ color: '#b45309', fontSize: 12 }}>ANCAMAN (THREATS)</strong>
                      <p style={{ fontSize: 11, marginTop: 4, lineHeight: 1.4 }}>{report.swot.ancaman}</p>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <h2 style={{ fontSize: 16, fontWeight: 'bold', borderBottom: '1px solid #333', paddingBottom: 6, marginBottom: 10 }}>3. Cadangan Pengkomersialan</h2>
              {report.saranan.map((item, idx) => (
                <div key={idx} style={{ marginBottom: 12 }}>
                  <strong style={{ fontSize: 12 }}>{idx + 1}. Aspek: {item.aspek}</strong>
                  <p style={{ fontSize: 11, marginTop: 2, lineHeight: 1.4 }}>{item.huraian}</p>
                </div>
              ))}
            </div>

            <div>
              <h2 style={{ fontSize: 16, fontWeight: 'bold', borderBottom: '1px solid #333', paddingBottom: 6, marginBottom: 10 }}>4. Investor Elevator Pitch</h2>
              <p style={{ fontSize: 11, lineHeight: 1.5, fontStyle: 'italic', background: '#f9f9f9', padding: 12, borderRadius: 6, border: '1px solid #eee' }}>
                &ldquo;{report.elevatorPitch}&rdquo;
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Setup API key alert */}
      <div className="glass-card no-print" style={{ padding: '16px 20px', display: 'flex', alignItems: 'flex-start', gap: 12, borderColor: 'rgba(139,92,246,0.15)', background: 'rgba(139,92,246,0.02)', marginTop: 20 }}>
        <AlertCircle size={18} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: 2 }} />
        <div>
          <h3 style={{ fontSize: 12, fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Konfigurasi Enjin AI (Panduan Usahawan)</h3>
          <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4, lineHeight: 1.5 }}>
            Penganalisis ini sedia beroperasi secara luar talian (local offline) menggunakan sistem cadangan berasaskan skor juri. Untuk mendapatkan analisis perniagaan dinamik, terperinci dan diperibadikan secara langsung, sila masukkan kunci API anda di dalam fail <code style={{ color: '#fff', background: 'rgba(255,255,255,0.06)', padding: '2px 4px', borderRadius: 4 }}>.env.local</code>:
          </p>
          <code style={{ display: 'block', fontSize: 10, color: 'var(--primary)', background: 'var(--bg3)', padding: 10, borderRadius: 6, marginTop: 8, border: '1px solid var(--border)', fontFamily: 'monospace' }}>
            GEMINI_API_KEY=kunci_api_gemini_anda
          </code>
        </div>
      </div>

      {/* Global CSS overrides specifically for printer friendly layouts */}
      <style>{`
        @media print {
          body {
            background-color: #fff !important;
            color: #000 !important;
          }
          .sidebar, .bottom-nav, .topbar, .no-print, header, aside {
            display: none !important;
          }
          .main-content {
            margin-left: 0 !important;
            padding: 0 !important;
          }
          .page-content {
            padding: 0 !important;
            max-width: 100% !important;
            margin: 0 !important;
          }
          .print-only {
            display: flex !important;
            flex-direction: column !important;
          }
        }
      `}</style>
    </div>
  );
}
