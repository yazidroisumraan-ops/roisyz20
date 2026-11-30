import { CheckCircle2, Download, FileText, Home, Plus } from 'lucide-react';
import { CampaignEvaluation, KpiEvaluationSummary, ValidationResult } from '../types/evaluation';
import { evaluateKpis, getEffectivenessLevel } from '../utils/kpiCalculator';
import { generateEvaluationPdf } from '../utils/pdfGenerator';

interface CompletedViewProps {
  evaluation: CampaignEvaluation;
  validation: ValidationResult;
  kpiSummary: KpiEvaluationSummary;
  allEvaluations: CampaignEvaluation[];
  onBackToDashboard: () => void;
  onStartNew: () => void;
  onViewReport: (id: string) => void;
  onNotify: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

export function CompletedView({
  evaluation,
  validation,
  kpiSummary,
  allEvaluations,
  onBackToDashboard,
  onStartNew,
  onViewReport,
  onNotify,
}: CompletedViewProps) {
  const completedHistory = allEvaluations
    .filter((e) => e.status === 'completed')
    .sort(
      (a, b) =>
        new Date(b.completedAt || b.updatedAt).getTime() -
        new Date(a.completedAt || a.updatedAt).getTime()
    );

  const effLevel =
    evaluation.reportConclusion.effectivenessLevel || getEffectivenessLevel(kpiSummary);

  const handleDownloadCurrentPdf = () => {
    generateEvaluationPdf(evaluation, validation, kpiSummary);
    onNotify('success', 'PDF Diunduh', 'Laporan akhir evaluasi berhasil diunduh.');
  };

  return (
    <div className="space-y-8">
      {/* Completion Hero Notification */}
      <section className="rounded-2xl bg-obsidian-grid text-white border border-zinc-800/90 p-6 sm:p-10 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-yellow-400 text-zinc-950 flex items-center justify-center shrink-0 shadow-[0_4px_20px_rgba(250,204,21,0.28)]">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <p className="text-xs font-bold text-yellow-400 uppercase tracking-wider">
                Tahap 10 · Proses Evaluasi Selesai
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                Evaluasi Kampanye Berhasil Diselesaikan
              </h1>
              <p className="text-sm text-zinc-300 mt-2 max-w-2xl leading-relaxed">
                Laporan akhir untuk <strong className="text-white">{evaluation.campaign.name}</strong> telah tersimpan ke dalam arsip riwayat evaluasi dan siap diunduh atau dicetak kapan saja.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-zinc-900/80 backdrop-blur-sm border border-zinc-800 p-5 shrink-0 min-w-[220px]">
            <p className="text-xs text-zinc-400">Capaian Rata-Rata KPI</p>
            <p className="text-3xl font-extrabold font-mono tabular-nums text-yellow-400 mt-1">
              {kpiSummary.averageAchievement.toFixed(1)}%
            </p>
            <p className="text-xs font-bold text-emerald-400 mt-1">{effLevel}</p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadCurrentPdf}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 active:scale-[0.99] text-zinc-950 font-bold text-sm transition-all cursor-pointer shadow-[0_4px_20px_rgba(250,204,21,0.25)]"
          >
            <Download className="w-4 h-4" />
            <span>Download Laporan PDF</span>
          </button>

          <button
            type="button"
            onClick={() => onViewReport(evaluation.id)}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-700 font-semibold text-sm transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4 text-yellow-400" />
            <span>Lihat Preview Laporan</span>
          </button>

          <button
            type="button"
            onClick={onStartNew}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-700 font-semibold text-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-yellow-400" />
            <span>Mulai Evaluasi Baru</span>
          </button>

          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-transparent hover:bg-zinc-900 text-zinc-300 border border-zinc-800 font-medium text-sm transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Kembali ke Dashboard</span>
          </button>
        </div>
      </section>

      {/* Riwayat Laporan Sebelumnya */}
      <section className="bg-white rounded-2xl border border-zinc-200/90 overflow-hidden shadow-[0_1px_2px_rgba(9,9,11,0.04)]">
        <div className="p-5 sm:p-6 border-b border-zinc-200/80">
          <h2 className="text-base font-bold text-zinc-950">Riwayat Laporan Evaluasi Sebelumnya</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Daftar seluruh laporan akhir evaluasi kampanye kehumasan yang telah diselesaikan.
          </p>
        </div>

        <div className="divide-y divide-zinc-100">
          {completedHistory.map((item) => {
            const sum = evaluateKpis(item);
            return (
              <div
                key={item.id}
                className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-50/80 transition-colors"
              >
                <div>
                  <h3 className="text-sm font-bold text-zinc-950">{item.campaign.name}</h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {item.campaign.organization} · Tanggal Laporan:{' '}
                    <span className="font-mono">{item.reportConclusion.reportDate || '-'}</span> ·
                    Capaian:{' '}
                    <strong className="font-mono text-zinc-900">
                      {sum.averageAchievement.toFixed(1)}%
                    </strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onViewReport(item.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-yellow-400 text-xs font-bold whitespace-nowrap self-start sm:self-auto cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Buka Laporan</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
