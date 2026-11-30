import { ArrowLeft, ArrowRight, Save, TrendingUp } from 'lucide-react';
import { SuccessAnalysisData } from '../types/evaluation';

interface SuccessAnalysisProps {
  data: SuccessAnalysisData;
  averageAchievement: number;
  onChange: (updated: SuccessAnalysisData) => void;
  onSaveAndStay: () => void;
  onSaveAndContinue: () => void;
  onBackStep: () => void;
}

const TEXTAREA_CLASS =
  'w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-200 bg-[#FAFAFA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-yellow-400/60 focus:border-zinc-950 transition-all';

export function SuccessAnalysis({
  data,
  averageAchievement,
  onChange,
  onSaveAndStay,
  onSaveAndContinue,
  onBackStep,
}: SuccessAnalysisProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-emerald-700">
            Tahap 7A · Jalur Target KPI Tercapai ({averageAchievement.toFixed(1)}%)
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-tight mt-0.5">
            Analisis Faktor Keberhasilan &amp; Taktik Terbaik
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

      {/* Context Banner */}
      <div className="rounded-2xl bg-obsidian-grid text-white border border-zinc-800 p-6 flex items-start gap-4 shadow-sm">
        <div className="w-10 h-10 rounded-xl bg-yellow-400 text-zinc-950 flex items-center justify-center shrink-0">
          <TrendingUp className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-white">Target KPI Kampanye Tercapai 100%+</h2>
          <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
            Dokumentasikan faktor pendorong keberhasilan, strategi paling berdampak, dan praktik terbaik agar dapat direplikasi pada kampanye berikutnya.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200/90 p-6 sm:p-7 space-y-5 shadow-[0_1px_2px_rgba(9,9,11,0.04)]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              1. Faktor Keberhasilan Kampanye <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              value={data.successFactors}
              onChange={(e) => onChange({ ...data, successFactors: e.target.value })}
              placeholder="Identifikasi faktor kunci yang mendorong pencapaian seluruh target KPI..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              2. Strategi yang Paling Efektif <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              value={data.effectiveStrategies}
              onChange={(e) => onChange({ ...data, effectiveStrategies: e.target.value })}
              placeholder="Jelaskan pendekatan strategi komunikasi utama yang paling efektif..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              3. Taktik Komunikasi Terbaik <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              value={data.bestTactics}
              onChange={(e) => onChange({ ...data, bestTactics: e.target.value })}
              placeholder="Sebutkan taktik pelaksanaan (aktivasi, siaran pers, kolaborasi, konten) terbaik..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              4. Analisis Keberhasilan Media Komunikasi <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              value={data.mediaAnalysis}
              onChange={(e) => onChange({ ...data, mediaAnalysis: e.target.value })}
              placeholder="Analisis kinerja kanal media (media massa, media sosial, media internal, tatap muka)..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              5. Respons Audiens <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              value={data.audienceResponse}
              onChange={(e) => onChange({ ...data, audienceResponse: e.target.value })}
              placeholder="Jelaskan pola respons, perhatian, pemahaman, dan partisipasi audiens sasaran..."
              className={TEXTAREA_CLASS}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1.5">
              6. Pembelajaran dari Kampanye <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              value={data.keyLearnings}
              onChange={(e) => onChange({ ...data, keyLearnings: e.target.value })}
              placeholder="Tuliskan poin pembelajaran strategis untuk tim kehumasan di masa mendatang..."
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
