import { ArrowLeft, ArrowRight, Save } from 'lucide-react';
import { CampaignEvaluation, CampaignInfo, KpiTarget } from '../types/evaluation';
import { CampaignForm } from './CampaignForm';
import { KpiForm } from './KpiForm';

interface CampaignKpiStepProps {
  evaluation: CampaignEvaluation;
  onUpdate: (partial: Partial<CampaignEvaluation>) => void;
  onSaveAndStay: () => void;
  onSaveAndContinue: () => void;
  onBackToDashboard: () => void;
  onNotify: (type: 'success' | 'error' | 'warning', title: string, message: string) => void;
}

export function CampaignKpiStep({
  evaluation,
  onUpdate,
  onSaveAndStay,
  onSaveAndContinue,
  onBackToDashboard,
  onNotify,
}: CampaignKpiStepProps) {
  const handleCampaignChange = (campaign: CampaignInfo) => {
    onUpdate({ campaign });
  };

  const handleKpisChange = (kpis: KpiTarget[]) => {
    onUpdate({ kpis });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-amber-700">Tahap 02 · Persiapan Evaluasi</p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-tight mt-0.5">
            Siapkan Dokumen Tujuan &amp; Target KPI Kampanye
          </h1>
        </div>
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-950 self-start sm:self-auto cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Dashboard</span>
        </button>
      </div>

      <CampaignForm campaign={evaluation.campaign} onChange={handleCampaignChange} />

      <KpiForm kpis={evaluation.kpis} onChange={handleKpisChange} onNotify={onNotify} />

      {/* Action Bar */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onSaveAndStay}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 font-semibold text-sm transition-colors cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Simpan Data</span>
        </button>

        <button
          type="button"
          onClick={onSaveAndContinue}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 active:scale-[0.99] text-zinc-950 font-bold text-sm transition-all cursor-pointer shadow-[0_2px_12px_rgba(250,204,21,0.22)]"
        >
          <span>Simpan &amp; Lanjut ke Pengumpulan Data</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
