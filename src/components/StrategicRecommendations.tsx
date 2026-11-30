import { ArrowLeft, ArrowRight, Lightbulb, Save } from 'lucide-react';
import { RecommendationsData } from '../types/evaluation';

interface StrategicRecommendationsProps {
  data: RecommendationsData;
  branchSource: 'success' | 'failure';
  onChange: (updated: RecommendationsData) => void;
  onSaveAndStay: () => void;
  onSaveAndContinue: () => void;
  onBackToAnalysis: () => void;
}

const TEXTAREA_CLASS =
  'w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 bg-[#FAFAFA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-yellow-400/60 focus:border-zinc-950 transition-all';

export function StrategicRecommendations({
  data,
  branchSource,
  onChange,
  onSaveAndStay,
  onSaveAndContinue,
  onBackToAnalysis,
}: StrategicRecommendationsProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-amber-700">
            Tahap 08 · Titik Pertemuan Jalur Evaluasi
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-tight mt-0.5">
            Rancang Rekomendasi Strategis ke Depan
          </h1>
        </div>
        <button
          type="button"
          onClick={onBackToAnalysis}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-950 self-start sm:self-auto cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>
            Kembali ke {branchSource === 'success' ? 'Analisis Keberhasilan (7A)' : 'Identifikasi Masalah (7B)'}
          </span>
        </button>
      </div>

      {/* Convergence Banner */}
      <div className="rounded-2xl bg-obsidian-grid text-white border border-zinc-800 p-6 flex items-start gap-4 shadow-sm">
        <div className="w-10 h-10 rounded-xl bg-yellow-400 text-zinc-950 flex items-center justify-center shrink-0">
          <Lightbulb className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-white">
            Sintesis Rekomendasi Berbasis{' '}
            {branchSource === 'success'
              ? 'Analisis Faktor Keberhasilan (7A)'
              : 'Identifikasi Akar Masalah (7B)'}
          </h2>
          <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
            Seluruh rekomendasi strategis di bawah ini akan disimpan dan disusun secara otomatis ke dalam BAB VI Laporan Akhir Evaluasi Kampanye.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200/90 p-6 sm:p-7 space-y-5 shadow-[0_1px_2px_rgba(9,9,11,0.04)]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              1. Rekomendasi Strategi Kampanye Berikutnya <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              value={data.nextCampaignStrategy}
              onChange={(e) => onChange({ ...data, nextCampaignStrategy: e.target.value })}
              placeholder="Rumuskan arah strategi utama untuk kampanye kehumasan periode berikutnya..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              2. Perbaikan Taktik Komunikasi <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              value={data.tacticImprovements}
              onChange={(e) => onChange({ ...data, tacticImprovements: e.target.value })}
              placeholder="Jelaskan penyempurnaan taktik eksekusi pesan, format konten, dan pendekatan audiens..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              3. Rekomendasi Media Komunikasi <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              value={data.mediaRecommendations}
              onChange={(e) => onChange({ ...data, mediaRecommendations: e.target.value })}
              placeholder="Tentukan kombinasi kanal media (earned, owned, shared, paid) yang paling tepat..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              4. Strategi Peningkatan Efektivitas Kampanye <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              value={data.effectivenessStrategy}
              onChange={(e) => onChange({ ...data, effectivenessStrategy: e.target.value })}
              placeholder="Strategi monitoring berkala, pre-testing pesan, atau optimalisasi sumber daya tim..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              5. Target KPI untuk Kampanye Berikutnya <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              value={data.nextKpiTargets}
              onChange={(e) => onChange({ ...data, nextKpiTargets: e.target.value })}
              placeholder="Usulan benchmark atau penyesuaian target KPI Output, Outtakes, dan Outcomes berikutnya..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              6. Rencana Tindak Lanjut (Action Plan) <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              value={data.followUpPlan}
              onChange={(e) => onChange({ ...data, followUpPlan: e.target.value })}
              placeholder="Langkah konkret, jadwal pelaksanaan, dan penanggung jawab tindak lanjut..."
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
          <span>Simpan Rekomendasi</span>
        </button>

        <button
          type="button"
          onClick={onSaveAndContinue}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 active:scale-[0.99] text-zinc-950 font-bold text-sm transition-all cursor-pointer shadow-[0_2px_12px_rgba(250,204,21,0.22)]"
        >
          <span>Simpan &amp; Susun Laporan Akhir</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
