import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  FileText,
  FolderOpen,
  Layers,
  Play,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CampaignEvaluation, WorkflowStage } from '../types/evaluation';
import { evaluateKpis, FLOWCHART_STEPS } from '../utils/kpiCalculator';

interface DashboardProps {
  evaluations: CampaignEvaluation[];
  activeEvaluationId: string | null;
  onStartNew: () => void;
  onSelectEvaluation: (id: string, targetStage?: WorkflowStage) => void;
  onDeleteEvaluation: (id: string) => void;
  onLoadDemoData: () => void;
}

export function Dashboard({
  evaluations,
  activeEvaluationId,
  onStartNew,
  onSelectEvaluation,
  onDeleteEvaluation,
  onLoadDemoData,
}: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'completed'>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const total = evaluations.length;
    const completed = evaluations.filter((e) => e.status === 'completed').length;
    const inProgress = total - completed;

    const evaluatedSummaries = evaluations
      .filter((e) => e.kpis.length > 0 && e.dataEntries.length > 0)
      .map((e) => evaluateKpis(e));

    const avgAchievement =
      evaluatedSummaries.length > 0
        ? evaluatedSummaries.reduce((acc, s) => acc + s.averageAchievement, 0) /
          evaluatedSummaries.length
        : 0;

    return { total, completed, inProgress, avgAchievement };
  }, [evaluations]);

  const filteredEvaluations = useMemo(() => {
    return evaluations
      .filter((ev) => {
        if (statusFilter !== 'all' && ev.status !== statusFilter) return false;
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          ev.campaign.name.toLowerCase().includes(q) ||
          ev.campaign.organization.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [evaluations, searchQuery, statusFilter]);

  const activeEval = evaluations.find((e) => e.id === activeEvaluationId) || null;
  const activeStepMeta = activeEval
    ? FLOWCHART_STEPS.find((s) => s.id === activeEval.currentStage)
    : null;

  const hasDemoItems = evaluations.some((e) => e.isDemo);

  return (
    <div className="space-y-7">
      {/* Modern Architectural Hero Banner (Obsidian Grid + Electric Yellow) */}
      <section className="rounded-2xl bg-obsidian-grid text-white border border-zinc-800/90 p-6 sm:p-8 lg:p-10 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-8 flex flex-col justify-between space-y-5">
            <div className="space-y-3.5">
              <p className="text-xs font-bold text-yellow-400 tracking-wide">
                PR CAMPAIGN EVALUATION SYSTEM
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-[1.15] [text-wrap:balance]">
                Evaluasi Efektivitas Kampanye Kehumasan Secara Terstruktur &amp; Terukur
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
                Platform evaluasi kampanye Public Relations berbasis alur kerja KPI: penetapan target, pengumpulan data Output, Outtakes, dan Outcomes, validasi otomatis, analisis keputusan, hingga laporan akhir PDF siap cetak.
              </p>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartNew}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 active:scale-[0.99] text-zinc-950 font-bold text-sm transition-all cursor-pointer shadow-[0_4px_20px_rgba(250,204,21,0.25)] whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current shrink-0" />
                <span>Mulai Evaluasi</span>
              </button>

              {activeEval && activeEval.currentStage !== 'dashboard' && (
                <button
                  type="button"
                  onClick={() => onSelectEvaluation(activeEval.id, activeEval.currentStage)}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 text-white border border-zinc-700/80 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Lanjutkan Evaluasi Aktif</span>
                  <ArrowRight className="w-4 h-4 text-yellow-400 shrink-0" />
                </button>
              )}

              {!hasDemoItems && (
                <button
                  type="button"
                  onClick={onLoadDemoData}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-transparent hover:bg-zinc-900/70 text-zinc-300 hover:text-yellow-300 border border-zinc-800 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-yellow-400 shrink-0" />
                  <span>Muat Contoh Data Demo</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Progress Card */}
          <div className="lg:col-span-4 rounded-xl bg-zinc-900/75 backdrop-blur-sm border border-zinc-800 p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-300">Progress Proses Evaluasi</span>
              <span className="text-xs font-mono tabular-nums text-yellow-400 font-bold">
                {activeEval ? `Tahap ${activeStepMeta?.stepNumber || '01'}` : 'Siap Dimulai'}
              </span>
            </div>

            {activeEval ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-bold text-white line-clamp-1">
                    {activeEval.campaign.name || 'Kampanye Belum Dinamai'}
                  </p>
                  <p className="text-xs text-zinc-400 mt-0.5 line-clamp-1">
                    {activeEval.campaign.organization || 'Organisasi belum diisi'}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-zinc-400">
                    <span>Tahap Terakhir</span>
                    <span className="text-yellow-400 font-semibold">{activeStepMeta?.shortLabel}</span>
                  </div>
                  <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-yellow-400 to-amber-300 rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(12, Math.round((activeEval.highestUnlockedStageIndex / 9) * 100))
                        )}%`,
                      }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectEvaluation(activeEval.id, activeEval.currentStage)}
                  className="w-full py-2.5 px-3 rounded-xl bg-yellow-400/10 hover:bg-yellow-400/20 text-yellow-300 border border-yellow-400/30 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Buka Tahap {activeStepMeta?.stepNumber}: {activeStepMeta?.shortLabel}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Tekan <strong className="text-yellow-400">Mulai Evaluasi</strong> untuk menyusun dokumen tujuan, target KPI, dan validasi data secara sistematis.
                </p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-lg bg-zinc-950/90 border border-zinc-800">
                    <span className="block font-mono text-xs font-bold text-yellow-400">01–04</span>
                    <span className="block text-[11px] text-zinc-400 mt-0.5">Data &amp; Validasi</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-zinc-950/90 border border-zinc-800">
                    <span className="block font-mono text-xs font-bold text-yellow-400">05–7B</span>
                    <span className="block text-[11px] text-zinc-400 mt-0.5">KPI &amp; Analisis</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-zinc-950/90 border border-zinc-800">
                    <span className="block font-mono text-xs font-bold text-yellow-400">08–10</span>
                    <span className="block text-[11px] text-zinc-400 mt-0.5">Laporan PDF</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Modern Summary Metrics Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-zinc-200/90 p-5 shadow-[0_1px_2px_rgba(9,9,11,0.04)] hover:border-zinc-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500 font-medium">Total Evaluasi</span>
            <div className="w-8 h-8 rounded-lg bg-zinc-100 text-zinc-900 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold font-mono tabular-nums text-zinc-950 tracking-tight">
            {stats.total}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Tersimpan di browser Anda</p>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200/90 p-5 shadow-[0_1px_2px_rgba(9,9,11,0.04)] hover:border-zinc-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500 font-medium">Laporan Selesai</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold font-mono tabular-nums text-zinc-950 tracking-tight">
            {stats.completed}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Siap unduh &amp; cetak PDF</p>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200/90 p-5 shadow-[0_1px_2px_rgba(9,9,11,0.04)] hover:border-zinc-300 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500 font-medium">Sedang Berjalan</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold font-mono tabular-nums text-zinc-950 tracking-tight">
            {stats.inProgress}
          </p>
          <p className="mt-1 text-xs text-zinc-500">Dapat dilanjutkan kapan saja</p>
        </div>

        <div className="bg-zinc-950 rounded-2xl border border-zinc-800 p-5 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400 font-medium">Rata-Rata Capaian KPI</span>
            <div className="w-8 h-8 rounded-lg bg-yellow-400/15 text-yellow-400 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold font-mono tabular-nums text-yellow-400 tracking-tight">
            {stats.avgAchievement.toFixed(1)}%
          </p>
          <p className="mt-1 text-xs text-zinc-400">Standar target kelulusan 100%</p>
        </div>
      </section>

      {/* Modern Flowchart Pipeline */}
      <section className="bg-white rounded-2xl border border-zinc-200/90 p-6 shadow-[0_1px_2px_rgba(9,9,11,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-zinc-100">
          <div>
            <h2 className="text-base font-bold text-zinc-950">
              Peta Alur Evaluasi Efektivitas Kampanye Kehumasan
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Tahapan diselesaikan berurutan dengan percabangan otomatis pada validasi data dan keputusan KPI 100%.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { num: '01–02', title: 'Persiapan & Target KPI', desc: 'Identitas kampanye, tujuan, audiens, & indikator KPI' },
            { num: '03–04', title: 'Data & Validasi', desc: 'Output, Outtakes, Outcomes + Tools Tarik Data Baru' },
            { num: '05–06', title: 'Evaluasi & Keputusan KPI', desc: 'Hitung (Aktual / Target) × 100% & tentukan jalur analisis' },
            { num: '7A / 7B', title: 'Analisis Percabangan', desc: 'Tercapai → Taktik Terbaik · Gagal → Akar Masalah' },
            { num: '08–10', title: 'Rekomendasi & PDF', desc: 'Rencana strategis, laporan BAB I–VII, & selesai' },
          ].map((block, idx) => (
            <div
              key={block.num}
              className="group relative rounded-xl border border-zinc-200/80 bg-[#FAFAF8] hover:bg-white hover:border-zinc-300 p-4 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="inline-block font-mono tabular-nums text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-zinc-950 text-yellow-400">
                  {block.num}
                </span>
                {idx < 4 && (
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-300 hidden lg:block group-hover:text-zinc-500 transition-colors" />
                )}
              </div>
              <h3 className="text-xs font-bold text-zinc-950 mt-3">{block.title}</h3>
              <p className="text-xs text-zinc-600 mt-1 leading-relaxed">{block.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Riwayat Evaluasi Sebelumnya */}
      <section className="bg-white rounded-2xl border border-zinc-200/90 overflow-hidden shadow-[0_1px_2px_rgba(9,9,11,0.04)]">
        <div className="p-5 sm:p-6 border-b border-zinc-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-zinc-950">Riwayat Evaluasi Kampanye</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Seluruh data formulir dan laporan disimpan otomatis di penyimpanan lokal browser Anda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama kampanye..."
                className="pl-9 pr-3.5 py-2 text-xs rounded-xl border border-zinc-200 bg-[#FAFAFA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-yellow-400/60 focus:border-zinc-950 w-52 transition-all"
              />
            </div>

            <div className="flex items-center p-1 bg-zinc-100 rounded-xl">
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'draft', label: 'Berjalan' },
                  { id: 'completed', label: 'Selesai' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-zinc-950 text-yellow-400 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredEvaluations.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-zinc-100 text-zinc-500 flex items-center justify-center mx-auto">
              <FolderOpen className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-zinc-950">
              {evaluations.length === 0
                ? 'Belum Ada Riwayat Evaluasi Kampanye'
                : 'Tidak Ada Kampanye yang Cocok dengan Filter'}
            </h3>
            <p className="text-xs text-zinc-500 max-w-md mx-auto leading-relaxed">
              Mulai evaluasi kampanye kehumasan baru atau muat contoh data demo untuk melihat alur perhitungan KPI dan laporan akhir.
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={onStartNew}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-bold text-xs transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Mulai Evaluasi Baru</span>
              </button>
              {evaluations.length === 0 && (
                <button
                  type="button"
                  onClick={onLoadDemoData}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-zinc-300 hover:bg-zinc-50 text-zinc-800 font-semibold text-xs transition-colors cursor-pointer"
                >
                  <span>Muat Contoh Data Demo</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50/80 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Nama Kampanye &amp; Instansi</th>
                  <th className="py-3.5 px-4">Tahap</th>
                  <th className="py-3.5 px-4 w-44">Capaian KPI</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-sm">
                {filteredEvaluations.map((ev) => {
                  const summary = ev.kpis.length > 0 ? evaluateKpis(ev) : null;
                  const stepMeta = FLOWCHART_STEPS.find((s) => s.id === ev.currentStage);
                  const pctVal =
                    summary && ev.dataEntries.length > 0 ? summary.averageAchievement : null;
                  return (
                    <tr key={ev.id} className="hover:bg-zinc-50/90 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-bold text-zinc-950">
                          {ev.campaign.name || 'Kampanye Tanpa Judul'}
                        </div>
                        <div className="text-xs text-zinc-500 mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span>{ev.campaign.organization || 'Organisasi belum diisi'}</span>
                          {ev.isDemo && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-700 font-semibold">Data Demo</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-xs text-zinc-700 whitespace-nowrap">
                        <span className="font-mono font-bold text-zinc-950 mr-1.5">
                          {stepMeta?.stepNumber || '01'}
                        </span>
                        {stepMeta?.shortLabel || 'Mulai'}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        {pctVal !== null ? (
                          <div className="flex items-center gap-2.5">
                            <div className="flex-1 h-1.5 bg-zinc-200 rounded-full overflow-hidden min-w-[60px]">
                              <div
                                className={`h-full rounded-full ${
                                  pctVal >= 100 ? 'bg-emerald-600' : 'bg-amber-500'
                                }`}
                                style={{ width: `${Math.min(100, Math.max(0, pctVal))}%` }}
                              />
                            </div>
                            <span className="font-mono tabular-nums text-xs font-bold text-zinc-950">
                              {pctVal.toFixed(1)}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-zinc-400 font-mono">-</span>
                        )}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        {ev.status === 'completed' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            Selesai
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            Proses
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {ev.status === 'completed' ? (
                            <button
                              type="button"
                              onClick={() => onSelectEvaluation(ev.id, 'report')}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-950 text-yellow-400 hover:bg-zinc-800 text-xs font-bold transition-colors cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>Lihat Laporan</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onSelectEvaluation(ev.id, ev.currentStage)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-xs font-bold transition-colors cursor-pointer"
                            >
                              <span>Lanjutkan</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {confirmDeleteId === ev.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteEvaluation(ev.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                              >
                                Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1.5 rounded-lg border border-zinc-300 text-zinc-600 text-xs cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(ev.id)}
                              className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              aria-label="Hapus evaluasi"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
