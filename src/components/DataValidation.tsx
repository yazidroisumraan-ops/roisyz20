import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  Wrench,
  XCircle,
} from 'lucide-react';
import { DataCategory, ValidationResult, WorkflowStage } from '../types/evaluation';

interface DataValidationProps {
  validation: ValidationResult;
  onRevalidate: () => void;
  onUseAdditionalTools: (category?: DataCategory) => void;
  onGoToFix: (stage: WorkflowStage, category?: DataCategory) => void;
  onProceedToKpiEvaluation: () => void;
}

export function DataValidation({
  validation,
  onRevalidate,
  onUseAdditionalTools,
  onGoToFix,
  onProceedToKpiEvaluation,
}: DataValidationProps) {
  const firstErrorCheck = validation.checks.find((c) => !c.passed && c.severity === 'error');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-amber-700">
            Tahap 04 · Gerbang Keputusan Validasi Data
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-tight mt-0.5">
            Validasi Data: Data Lengkap &amp; Valid?
          </h1>
        </div>

        <button
          type="button"
          onClick={onRevalidate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-900 self-start sm:self-auto cursor-pointer shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Periksa Ulang Otomatis</span>
        </button>
      </div>

      {/* Automatic Branch Status Banner */}
      <section
        className={`rounded-2xl p-6 sm:p-8 border shadow-sm ${
          validation.isValid
            ? 'bg-emerald-950 text-white border-emerald-800/80'
            : 'bg-obsidian-grid text-white border-red-500/50'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                validation.isValid ? 'bg-emerald-400 text-zinc-950' : 'bg-red-600 text-white'
              }`}
            >
              {validation.isValid ? (
                <CheckCircle2 className="w-7 h-7" />
              ) : (
                <XCircle className="w-7 h-7" />
              )}
            </div>
            <div>
              <p
                className={`text-xs font-bold uppercase tracking-wider ${
                  validation.isValid ? 'text-emerald-300' : 'text-red-400'
                }`}
              >
                Hasil Pemeriksaan Sistem Otomatis
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold mt-1">
                {validation.isValid ? 'Data Valid' : 'Data Belum Lengkap'}
              </h2>
              <p className="text-sm text-zinc-300 mt-1.5 max-w-2xl leading-relaxed">
                {validation.isValid
                  ? 'Seluruh data wajib kampanye, target KPI, kategori Output/Outtakes/Outcomes, serta keterbandingan target dan aktual telah terpenuhi. Anda dapat melanjutkan ke tahap Evaluasi KPI.'
                  : 'Terdapat data wajib yang belum diisi, format belum valid, atau target KPI belum memiliki data realisasi aktual. Perbaiki data terlebih dahulu sebelum membandingkan KPI.'}
              </p>
            </div>
          </div>

          <div className="lg:text-right shrink-0 space-y-1.5 bg-black/25 rounded-xl px-5 py-3.5 border border-white/10">
            <p className="text-xs text-zinc-400">Skor Kelengkapan Wajib</p>
            <p
              className={`text-3xl font-extrabold font-mono tabular-nums ${
                validation.isValid ? 'text-emerald-300' : 'text-yellow-400'
              }`}
            >
              {validation.scorePercentage}%
            </p>
            <p className="text-xs text-zinc-400 font-mono tabular-nums">
              {validation.passedCount} / {validation.totalChecks} kriteria terpenuhi
            </p>
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div className="mt-6 h-2 w-full bg-black/40 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              validation.isValid ? 'bg-emerald-400' : 'bg-yellow-400'
            }`}
            style={{ width: `${validation.scorePercentage}%` }}
          />
        </div>

        {/* Branch Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {validation.isValid ? (
            <button
              type="button"
              onClick={onProceedToKpiEvaluation}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 active:scale-[0.99] text-zinc-950 font-bold text-sm transition-all cursor-pointer shadow-[0_4px_16px_rgba(250,204,21,0.2)]"
            >
              <span>Lanjutkan Menuju Perbandingan KPI</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onUseAdditionalTools(firstErrorCheck?.fixCategory)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 active:scale-[0.99] text-zinc-950 font-bold text-sm transition-all cursor-pointer shadow-[0_4px_16px_rgba(250,204,21,0.2)]"
              >
                <Wrench className="w-4 h-4" />
                <span>Gunakan Tools Tambahan untuk Tarik Data Baru</span>
              </button>
              <button
                type="button"
                onClick={() => onGoToFix('data_collection', firstErrorCheck?.fixCategory)}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-700 font-semibold text-sm transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Pengumpulan Data</span>
              </button>
            </>
          )}
        </div>
      </section>

      {/* Detailed Automated Check Matrix */}
      <section className="bg-white rounded-2xl border border-zinc-200/90 overflow-hidden shadow-[0_1px_2px_rgba(9,9,11,0.04)]">
        <div className="p-5 sm:p-6 border-b border-zinc-200/80">
          <h3 className="text-base font-bold text-zinc-950">Rincian Pemeriksaan Validasi Data</h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Sistem memverifikasi kelengkapan kolom wajib, validitas format angka &amp; tanggal, serta keterbandingan target KPI dan realisasi aktual.
          </p>
        </div>

        <div className="divide-y divide-zinc-100">
          {validation.checks.map((check) => (
            <div key={check.id} className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-zinc-50/60 transition-colors">
              <div className="flex items-start gap-3.5">
                {check.passed ? (
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4.5 h-4.5" />
                  </div>
                ) : check.severity === 'error' ? (
                  <div className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0 mt-0.5">
                    <XCircle className="w-4.5 h-4.5" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertTriangle className="w-4.5 h-4.5" />
                  </div>
                )}

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-zinc-950">{check.label}</h4>
                    <span
                      className={`text-xs font-bold ${
                        check.passed
                          ? 'text-emerald-700'
                          : check.severity === 'error'
                          ? 'text-red-600'
                          : 'text-amber-700'
                      }`}
                    >
                      {check.passed ? '· Valid' : check.severity === 'error' ? '· Perlu Diperbaiki' : '· Rekomendasi'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-1">{check.description}</p>

                  {!check.passed && check.missingDetails.length > 0 && (
                    <ul className="mt-2.5 space-y-1 text-xs text-red-700 bg-red-50/80 border border-red-200/80 rounded-xl p-3.5">
                      {check.missingDetails.map((detail, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="font-mono font-bold">•</span>
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {!check.passed && (
                <button
                  type="button"
                  onClick={() => onGoToFix(check.fixTargetStage, check.fixCategory)}
                  className="px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-yellow-400 text-xs font-bold transition-colors whitespace-nowrap self-start shrink-0 cursor-pointer"
                >
                  Perbaiki Sekarang
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
