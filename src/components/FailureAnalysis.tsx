import { ArrowLeft, ArrowRight, Save, ShieldAlert } from 'lucide-react';
import { FailureAnalysisData, KpiComparisonRow } from '../types/evaluation';
import { formatNumber } from '../utils/kpiCalculator';

interface FailureAnalysisProps {
  data: FailureAnalysisData;
  failedKpis: KpiComparisonRow[];
  onChange: (updated: FailureAnalysisData) => void;
  onSaveAndStay: () => void;
  onSaveAndContinue: () => void;
  onBackStep: () => void;
}

const TEXTAREA_CLASS =
  'w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 bg-[#FAFAFA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-yellow-400/60 focus:border-zinc-950 transition-all';

export function FailureAnalysis({
  data,
  failedKpis,
  onChange,
  onSaveAndStay,
  onSaveAndContinue,
  onBackStep,
}: FailureAnalysisProps) {
  const autoFailedSummary = failedKpis
    .map(
      (k) =>
        `${k.name} (Aktual: ${formatNumber(k.actualValue)} ${k.unit} vs Target: ${formatNumber(
          k.targetValue
        )} ${k.unit} — ${k.achievementPercentage.toFixed(1)}%)`
    )
    .join('; ');

  const handleAutoFillFailed = () => {
    onChange({ ...data, unachievedKpiSummary: autoFailedSummary });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-red-600">
            Tahap 7B · Jalur Target KPI Tidak Tercapai (&lt; 100%)
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-tight mt-0.5">
            Identifikasi Akar Masalah &amp; Kekurangan Kampanye
          </h1>
        </div>
        <button
          type="button"
          onClick={onBackStep}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-950 self-start sm:self-auto cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Evaluasi KPI</span>
        </button>
      </div>

      {/* Automatic List of Unachieved KPIs */}
      <div className="rounded-2xl bg-obsidian-grid text-white border border-red-500/40 p-6 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">
                {failedKpis.length} Indikator KPI Tidak Mencapai Target 100%
              </h2>
              <p className="text-xs text-zinc-300 mt-0.5">
                Lakukan diagnosis mendalam terhadap penyebab, hambatan, dan kelemahan strategi maupun pelaksanaan.
              </p>
            </div>
          </div>
          {failedKpis.length > 0 && (
            <button
              type="button"
              onClick={handleAutoFillFailed}
              className="px-3.5 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-xs font-bold whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              Isi Otomatis Daftar KPI Gagal
            </button>
          )}
        </div>

        {failedKpis.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
            {failedKpis.map((k) => (
              <div
                key={k.kpiId}
                className="rounded-xl bg-zinc-900/80 border border-zinc-800 px-3.5 py-3 text-xs"
              >
                <p className="font-semibold text-white truncate">{k.name}</p>
                <p className="text-zinc-400 font-mono tabular-nums mt-1">
                  Aktual {formatNumber(k.actualValue)} / Target {formatNumber(k.targetValue)} {k.unit} ·{' '}
                  <span className="text-red-400 font-bold">{k.achievementPercentage.toFixed(1)}%</span>
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200/90 p-6 sm:p-7 space-y-5 shadow-[0_1px_2px_rgba(9,9,11,0.04)]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              1. Indikator KPI yang Tidak Tercapai <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={2}
              value={data.unachievedKpiSummary}
              onChange={(e) => onChange({ ...data, unachievedKpiSummary: e.target.value })}
              placeholder="Tuliskan atau klik tombol Isi Otomatis untuk merangkum indikator KPI yang belum mencapai 100%..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              2. Penyebab Tidak Tercapainya KPI <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              value={data.failureCauses}
              onChange={(e) => onChange({ ...data, failureCauses: e.target.value })}
              placeholder="Jelaskan secara objektif penyebab langsung rendahnya realisasi KPI..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              3. Hambatan Kampanye <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              value={data.campaignObstacles}
              onChange={(e) => onChange({ ...data, campaignObstacles: e.target.value })}
              placeholder="Identifikasi hambatan internal (anggaran, SDM, waktu) maupun eksternal (isu publik, kompetitor)..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              4. Kelemahan Strategi Komunikasi <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              value={data.strategyWeaknesses}
              onChange={(e) => onChange({ ...data, strategyWeaknesses: e.target.value })}
              placeholder="Analisis kelemahan pada perumusan pesan kunci, segmentasi audiens, atau pemilihan media..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              5. Kekurangan Pelaksanaan Kampanye <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              value={data.executionShortcomings}
              onChange={(e) => onChange({ ...data, executionShortcomings: e.target.value })}
              placeholder="Jelaskan kekurangan teknis di lapangan, ketepatan jadwal, atau koordinasi tim pelaksana..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              6. Faktor Penyebab Utama Kegagalan (Root Cause) <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={3}
              value={data.rootFailureFactors}
              onChange={(e) => onChange({ ...data, rootFailureFactors: e.target.value })}
              placeholder="Simpulkan akar masalah paling fundamental yang menjadi prioritas perbaikan pada tahap rekomendasi..."
              className={TEXTAREA_CLASS}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onSaveAndStay}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 font-semibold text-sm transition-colors cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Simpan Analisis</span>
        </button>

        <button
          type="button"
          onClick={onSaveAndContinue}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 active:scale-[0.99] text-zinc-950 font-bold text-sm transition-all cursor-pointer shadow-[0_2px_12px_rgba(250,204,21,0.22)]"
        >
          <span>Simpan &amp; Lanjut ke Rekomendasi Strategis</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
