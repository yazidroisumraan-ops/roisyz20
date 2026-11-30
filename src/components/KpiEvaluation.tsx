import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  ShieldAlert,
  Target,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiEvaluationSummary } from '../types/evaluation';
import { formatCategoryLabel, formatNumber } from '../utils/kpiCalculator';

interface KpiEvaluationProps {
  summary: KpiEvaluationSummary;
  onBackToValidation: () => void;
  onProceedToBranch: (branch: 'success' | 'failure') => void;
}

export function KpiEvaluation({
  summary,
  onBackToValidation,
  onProceedToBranch,
}: KpiEvaluationProps) {
  const [chartMode, setChartMode] = useState<'percentage' | 'raw'>('percentage');

  const chartData = summary.rows.map((r) => ({
    name: r.name.length > 22 ? `${r.name.slice(0, 22)}…` : r.name,
    fullName: r.name,
    pencapaian: r.achievementPercentage,
    target: r.targetValue,
    aktual: r.actualValue,
    unit: r.unit,
    tercapai: r.status === 'tercapai',
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-amber-700">
            Tahap 05 &amp; 06 · Evaluasi Kinerja &amp; Keputusan
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-tight mt-0.5">
            Bandingkan Data Aktual dengan Target KPI
          </h1>
        </div>
        <button
          type="button"
          onClick={onBackToValidation}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-950 self-start sm:self-auto cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Validasi</span>
        </button>
      </div>

      {/* Ringkasan KPI */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-950 text-white rounded-2xl border border-zinc-800 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400 font-medium">Rata-Rata Pencapaian</span>
            <div className="w-8 h-8 rounded-lg bg-yellow-400/15 text-yellow-400 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold font-mono tabular-nums text-yellow-400 tracking-tight">
            {summary.averageAchievement.toFixed(1)}%
          </p>
          <p className="mt-1 text-xs text-zinc-400">Standar kelulusan: 100%</p>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200/90 p-5 shadow-[0_1px_2px_rgba(9,9,11,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500 font-medium">Total Indikator KPI</span>
            <span className="font-mono text-[11px] font-bold px-2 py-1 rounded-md bg-zinc-100 text-zinc-900">
              KPI
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold font-mono tabular-nums text-zinc-950 tracking-tight">
            {summary.totalKpis}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Dihitung otomatis dari data aktual</p>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200/90 p-5 shadow-[0_1px_2px_rgba(9,9,11,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500 font-medium">KPI Tercapai (≥ 100%)</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold font-mono tabular-nums text-emerald-700 tracking-tight">
            {summary.achievedCount}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Memenuhi atau melampaui target</p>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200/90 p-5 shadow-[0_1px_2px_rgba(9,9,11,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500 font-medium">KPI Tidak Tercapai (&lt; 100%)</span>
            <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold font-mono tabular-nums text-red-600 tracking-tight">
            {summary.notAchievedCount}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Di bawah standar target 100%</p>
        </div>
      </section>

      {/* Grafik Batang Perbandingan */}
      <section className="bg-white rounded-2xl border border-zinc-200/90 p-6 sm:p-7 space-y-5 shadow-[0_1px_2px_rgba(9,9,11,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-zinc-950">
              Visualisasi Grafik Pencapaian KPI
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Rumus: Persentase Pencapaian = (Realisasi Aktual / Target KPI) × 100%
            </p>
          </div>

          <div className="flex items-center p-1 bg-zinc-100 rounded-xl self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setChartMode('percentage')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                chartMode === 'percentage'
                  ? 'bg-zinc-950 text-yellow-400 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              Persentase Capaian (%)
            </button>
            <button
              type="button"
              onClick={() => setChartMode('raw')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                chartMode === 'raw'
                  ? 'bg-zinc-950 text-yellow-400 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              Target vs Aktual
            </button>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartMode === 'percentage' ? (
              <BarChart data={chartData} margin={{ top: 16, right: 20, left: 0, bottom: 20 }}>
                <defs>
                  <linearGradient id="yellowBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FACC15" stopOpacity={1} />
                    <stop offset="100%" stopColor="#EAB308" stopOpacity={0.9} />
                  </linearGradient>
                  <linearGradient id="redBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#EF4444" stopOpacity={1} />
                    <stop offset="100%" stopColor="#DC2626" stopOpacity={0.9} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#3f3f46' }}
                  axisLine={{ stroke: '#d4d4d8' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#3f3f46' }}
                  unit="%"
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [`${Number(value).toFixed(1)}%`, 'Pencapaian']}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
                  contentStyle={{
                    backgroundColor: '#09090b',
                    borderColor: '#27272a',
                    borderRadius: '12px',
                    color: '#ffffff',
                    fontSize: '12px',
                  }}
                />
                <ReferenceLine
                  y={100}
                  stroke="#09090b"
                  strokeDasharray="4 4"
                  strokeWidth={2}
                  label={{
                    value: 'Target 100%',
                    position: 'insideTopRight',
                    fill: '#09090b',
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                />
                <Bar dataKey="pencapaian" radius={[8, 8, 0, 0]} maxBarSize={56}>
                  {chartData.map((entry, idx) => (
                    <Cell
                      key={`cell-${idx}`}
                      fill={entry.tercapai ? 'url(#yellowBarGrad)' : 'url(#redBarGrad)'}
                    />
                  ))}
                </Bar>
              </BarChart>
            ) : (
              <BarChart data={chartData} margin={{ top: 16, right: 20, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#3f3f46' }}
                  axisLine={{ stroke: '#d4d4d8' }}
                  tickLine={false}
                />
                <YAxis tick={{ fontSize: 11, fill: '#3f3f46' }} axisLine={false} tickLine={false} />
                <Tooltip
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
                  contentStyle={{
                    backgroundColor: '#09090b',
                    borderColor: '#27272a',
                    borderRadius: '12px',
                    color: '#ffffff',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="target" name="Target KPI" fill="#18181b" radius={[6, 6, 0, 0]} maxBarSize={32} />
                <Bar dataKey="aktual" name="Realisasi Aktual" fill="#FACC15" radius={[6, 6, 0, 0]} maxBarSize={32} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </section>

      {/* Tabel Perbandingan KPI & Progress Bar */}
      <section className="bg-white rounded-2xl border border-zinc-200/90 overflow-hidden shadow-[0_1px_2px_rgba(9,9,11,0.04)]">
        <div className="p-5 sm:p-6 border-b border-zinc-200/80">
          <h2 className="text-base font-bold text-zinc-950">Tabel Rincian Evaluasi Target vs Realisasi KPI</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50/80 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Indikator KPI</th>
                <th className="py-3.5 px-4">Kategori</th>
                <th className="py-3.5 px-4 text-right">Target KPI</th>
                <th className="py-3.5 px-4 text-right">Realisasi Aktual</th>
                <th className="py-3.5 px-4 text-right">Selisih</th>
                <th className="py-3.5 px-4 w-48">Progress &amp; Capaian</th>
                <th className="py-3.5 px-5">Status KPI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-sm">
              {summary.rows.map((row) => {
                const isMet = row.status === 'tercapai';
                const clampedPct = Math.min(100, Math.max(0, row.achievementPercentage));
                return (
                  <tr key={row.kpiId} className="hover:bg-zinc-50/80 transition-colors">
                    <td className="py-4 px-5 font-semibold text-zinc-950">{row.name}</td>
                    <td className="py-4 px-4 text-xs text-zinc-600 whitespace-nowrap">
                      {formatCategoryLabel(row.category)}
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums text-xs text-zinc-700 whitespace-nowrap">
                      {formatNumber(row.targetValue)} {row.unit}
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums text-xs font-bold text-zinc-950 whitespace-nowrap">
                      {formatNumber(row.actualValue)} {row.unit}
                    </td>
                    <td
                      className={`py-4 px-4 text-right font-mono tabular-nums text-xs font-semibold whitespace-nowrap ${
                        row.difference >= 0 ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      {row.difference >= 0 ? '+' : ''}
                      {formatNumber(row.difference)} {row.unit}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 h-2 bg-zinc-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${isMet ? 'bg-emerald-600' : 'bg-red-600'}`}
                            style={{ width: `${clampedPct}%` }}
                          />
                        </div>
                        <span className="font-mono tabular-nums text-xs font-bold text-zinc-950 w-14 text-right">
                          {row.achievementPercentage.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap">
                      {isMet ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          Tercapai
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600">
                          <XCircle className="w-4 h-4 shrink-0" />
                          Tidak Tercapai
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Tahap 6: Gerbang Keputusan Otomatis */}
      <section className="rounded-2xl bg-obsidian-grid text-white border border-zinc-800/90 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-yellow-400">
              <GitBranch className="w-4 h-4" />
              <span>Tahap 06 · Keputusan Otomatis: Apakah Target KPI Tercapai?</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              {summary.overallAchieved
                ? 'Keputusan: TARGET KPI TERCAPAI (≥ 100%)'
                : 'Keputusan: TARGET KPI TIDAK TERCAPAI (< 100%)'}
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed">
              {summary.overallAchieved
                ? `Seluruh ${summary.totalKpis} indikator KPI mencapai standar minimal 100% (rata-rata ${summary.averageAchievement.toFixed(
                    1
                  )}%). Sistem mengarahkan Anda ke jalur 7A untuk menganalisis faktor keberhasilan dan taktik terbaik.`
                : `Terdapat ${summary.notAchievedCount} dari ${summary.totalKpis} indikator KPI yang berada di bawah target 100%. Sistem mengarahkan Anda ke jalur 7B untuk mengidentifikasi akar masalah dan kekurangan kampanye.`}
            </p>
          </div>

          <div className="shrink-0">
            {summary.overallAchieved ? (
              <button
                type="button"
                onClick={() => onProceedToBranch('success')}
                className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 active:scale-[0.99] text-zinc-950 font-bold text-sm transition-all whitespace-nowrap cursor-pointer shadow-[0_4px_20px_rgba(250,204,21,0.25)]"
              >
                <TrendingUp className="w-4 h-4 shrink-0" />
                <span>Lanjut ke Analisis Keberhasilan (7A)</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onProceedToBranch('failure')}
                className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 active:scale-[0.99] text-zinc-950 font-bold text-sm transition-all whitespace-nowrap cursor-pointer shadow-[0_4px_20px_rgba(250,204,21,0.25)]"
              >
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Lanjut ke Identifikasi Akar Masalah (7B)</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
