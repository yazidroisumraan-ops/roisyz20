import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FileCheck2,
  Printer,
  Save,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CampaignEvaluation,
  KpiEvaluationSummary,
  ReportConclusionData,
  ValidationResult,
} from '../types/evaluation';
import { formatCategoryLabel, formatNumber, getEffectivenessLevel } from '../utils/kpiCalculator';
import { generateEvaluationPdf } from '../utils/pdfGenerator';

interface FinalReportProps {
  evaluation: CampaignEvaluation;
  validation: ValidationResult;
  kpiSummary: KpiEvaluationSummary;
  onUpdateConclusion: (conclusion: ReportConclusionData) => void;
  onSaveDraftReport: () => void;
  onCompleteEvaluation: () => void;
  onBackToRecommendations: () => void;
  onNotify: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

const INPUT_CLASS =
  'w-full px-3.5 py-2 text-sm rounded-xl border border-zinc-200 bg-[#FAFAFA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-yellow-400/60 focus:border-zinc-950 transition-all';

export function FinalReport({
  evaluation,
  validation,
  kpiSummary,
  onUpdateConclusion,
  onSaveDraftReport,
  onCompleteEvaluation,
  onBackToRecommendations,
  onNotify,
}: FinalReportProps) {
  const [showEditor, setShowEditor] = useState(true);

  const defaultEffLevel = getEffectivenessLevel(kpiSummary);
  const defaultSummary = `Berdasarkan hasil pengumpulan data Output, Outtakes, dan Outcomes serta pengujian validasi otomatis, kampanye "${
    evaluation.campaign.name || '-'
  }" mencatat rata-rata pencapaian KPI sebesar ${kpiSummary.averageAchievement.toFixed(
    1
  )}% dengan ${kpiSummary.achievedCount} dari ${kpiSummary.totalKpis} indikator KPI mencapai standar target 100%.`;
  const defaultConclusion = kpiSummary.overallAchieved
    ? `Kampanye kehumasan "${evaluation.campaign.name}" dinilai ${defaultEffLevel.toLowerCase()} karena seluruh indikator target KPI tercapai dan melampaui standar minimal 100%. Rekomendasi strategis yang dirumuskan siap diimplementasikan untuk peningkatan skala kampanye berikutnya.`
    : `Kampanye kehumasan "${evaluation.campaign.name}" belum memenuhi seluruh target KPI (${kpiSummary.notAchievedCount} indikator berada di bawah 100%). Implementasi rencana tindak lanjut dan perbaikan taktik komunikasi pada BAB VI diperlukan untuk meningkatkan efektivitas kampanye mendatang.`;

  const conclusion = evaluation.reportConclusion;
  const resolvedEffLevel = conclusion.effectivenessLevel || defaultEffLevel;
  const resolvedSummary = conclusion.evaluationSummary || defaultSummary;
  const resolvedFinalConclusion = conclusion.finalConclusion || defaultConclusion;

  const chartData = kpiSummary.rows.map((r) => ({
    name: r.name.length > 20 ? `${r.name.slice(0, 20)}…` : r.name,
    fullName: r.name,
    pencapaian: r.achievementPercentage,
    tercapai: r.status === 'tercapai',
  }));

  const handleDownloadPdf = () => {
    try {
      const preparedEval: CampaignEvaluation = {
        ...evaluation,
        reportConclusion: {
          ...conclusion,
          effectivenessLevel: resolvedEffLevel,
          evaluationSummary: resolvedSummary,
          finalConclusion: resolvedFinalConclusion,
        },
      };
      generateEvaluationPdf(preparedEval, validation, kpiSummary);
      onNotify('success', 'PDF Berhasil Diunduh', 'Laporan evaluasi akhir format PDF telah dibuat dan diunduh.');
    } catch {
      onNotify('error', 'Gagal Membuat PDF', 'Terjadi kesalahan saat menyusun dokumen PDF.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleAutofillConclusion = () => {
    onUpdateConclusion({
      ...conclusion,
      effectivenessLevel: defaultEffLevel,
      evaluationSummary: defaultSummary,
      finalConclusion: defaultConclusion,
    });
    onNotify('info', 'Kesimpulan Disusun Otomatis', 'Teks BAB VII berhasil diisi otomatis dari hasil evaluasi.');
  };

  const outputEntries = evaluation.dataEntries.filter((e) => e.category === 'output');
  const outtakesEntries = evaluation.dataEntries.filter((e) => e.category === 'outtakes');
  const outcomesEntries = evaluation.dataEntries.filter((e) => e.category === 'outcomes');

  return (
    <div className="space-y-6">
      {/* Header & Action Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-bold text-amber-700">
            Tahap 09 · Penyusunan &amp; Publikasi Laporan Akhir
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-tight mt-0.5">
            Susun Laporan Akhir Evaluasi Kampanye
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToRecommendations}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Tahap 08</span>
          </button>

          <button
            type="button"
            onClick={() => setShowEditor((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-800 cursor-pointer"
          >
            {showEditor ? <Eye className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
            <span>{showEditor ? 'Sembunyikan Editor BAB VII' : 'Edit Metadata & BAB VII'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-900 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-yellow-400 text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>

          <button
            type="button"
            onClick={onCompleteEvaluation}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-xs font-bold cursor-pointer shadow-xs"
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>Simpan &amp; Selesaikan</span>
          </button>
        </div>
      </div>

      {/* Editor BAB VII & Identitas Penyusun */}
      {showEditor && (
        <section className="bg-white rounded-2xl border border-zinc-200/90 p-6 space-y-4 shadow-[0_1px_2px_rgba(9,9,11,0.04)] no-print">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 pb-3">
            <div>
              <h2 className="text-sm font-bold text-zinc-950">
                Pengaturan Penyusun &amp; Kesimpulan Laporan (BAB VII)
              </h2>
              <p className="text-xs text-zinc-500">
                Bab I s.d. VI diambil otomatis dari seluruh formulir yang telah Anda isi. Sesuaikan kesimpulan akhir di bawah ini bila diperlukan.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAutofillConclusion}
              className="px-3.5 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-900 text-xs font-semibold self-start sm:self-auto cursor-pointer"
            >
              Isi Otomatis Kesimpulan
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-800 mb-1">
                Nama Penyusun / Tim Evaluator
              </label>
              <input
                type="text"
                value={conclusion.evaluatorName}
                onChange={(e) => onUpdateConclusion({ ...conclusion, evaluatorName: e.target.value })}
                placeholder="Contoh: Divisi Riset & Evaluasi Humas"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-800 mb-1">
                Tanggal Laporan
              </label>
              <input
                type="date"
                value={conclusion.reportDate}
                onChange={(e) => onUpdateConclusion({ ...conclusion, reportDate: e.target.value })}
                className={`${INPUT_CLASS} font-mono`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-800 mb-1">
                Tingkat Efektivitas Kampanye
              </label>
              <select
                value={resolvedEffLevel}
                onChange={(e) =>
                  onUpdateConclusion({ ...conclusion, effectivenessLevel: e.target.value })
                }
                className={INPUT_CLASS}
              >
                <option value="Sangat Efektif">Sangat Efektif</option>
                <option value="Efektif">Efektif</option>
                <option value="Cukup Efektif (Perlu Perbaikan)">Cukup Efektif (Perlu Perbaikan)</option>
                <option value="Kurang Efektif">Kurang Efektif</option>
              </select>
            </div>

            <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-1">
                  Ringkasan Hasil Evaluasi
                </label>
                <textarea
                  rows={3}
                  value={conclusion.evaluationSummary}
                  onChange={(e) =>
                    onUpdateConclusion({ ...conclusion, evaluationSummary: e.target.value })
                  }
                  placeholder={defaultSummary}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-1">
                  Kesimpulan Akhir
                </label>
                <textarea
                  rows={3}
                  value={conclusion.finalConclusion}
                  onChange={(e) =>
                    onUpdateConclusion({ ...conclusion, finalConclusion: e.target.value })
                  }
                  placeholder={defaultConclusion}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onSaveDraftReport}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-900 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Perubahan Laporan</span>
            </button>
          </div>
        </section>
      )}

      {/* Document Preview Sheet */}
      <article className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden print-sheet">
        {/* Formal Cover Header */}
        <div className="bg-obsidian-grid text-white px-6 sm:px-10 py-8 border-b-4 border-yellow-400">
          <p className="text-xs font-bold text-yellow-400 tracking-wider uppercase">
            PR CAMPAIGN EVALUATION SYSTEM · DOKUMEN LAPORAN RESMI
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-2 tracking-tight">
            LAPORAN AKHIR EVALUASI EFEKTIVITAS KAMPANYE KEHUMASAN
          </h2>
          <p className="text-sm sm:text-base text-zinc-300 mt-1.5 font-medium">
            {evaluation.campaign.name || 'Kampanye Kehumasan'}
          </p>
          <div className="mt-5 pt-4 border-t border-zinc-800 flex flex-wrap gap-x-6 gap-y-2 text-xs text-zinc-400">
            <span>
              Instansi: <strong className="text-white">{evaluation.campaign.organization || '-'}</strong>
            </span>
            <span>
              Penyusun:{' '}
              <strong className="text-white">
                {conclusion.evaluatorName || 'Tim Evaluasi Kehumasan'}
              </strong>
            </span>
            <span>
              Tanggal Laporan:{' '}
              <strong className="text-white font-mono">{conclusion.reportDate || '-'}</strong>
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-10 space-y-10 text-zinc-900">
          {/* BAB I */}
          <section className="space-y-4 avoid-break">
            <h3 className="text-base font-extrabold text-zinc-950 pb-2 border-b-2 border-zinc-950">
              BAB I. IDENTITAS KAMPANYE
            </h3>
            <div className="overflow-x-auto border border-zinc-200 rounded-xl">
              <table className="w-full text-sm text-left border-collapse">
                <tbody className="divide-y divide-zinc-200">
                  <tr>
                    <th className="py-3 px-4 bg-zinc-50 font-semibold text-zinc-700 w-52">Nama Kampanye</th>
                    <td className="py-3 px-4 font-semibold text-zinc-950">{evaluation.campaign.name || '-'}</td>
                  </tr>
                  <tr>
                    <th className="py-3 px-4 bg-zinc-50 font-semibold text-zinc-700">Organisasi / Instansi</th>
                    <td className="py-3 px-4">{evaluation.campaign.organization || '-'}</td>
                  </tr>
                  <tr>
                    <th className="py-3 px-4 bg-zinc-50 font-semibold text-zinc-700">Tujuan Kampanye</th>
                    <td className="py-3 px-4 leading-relaxed">{evaluation.campaign.objective || '-'}</td>
                  </tr>
                  <tr>
                    <th className="py-3 px-4 bg-zinc-50 font-semibold text-zinc-700">Target Audiens</th>
                    <td className="py-3 px-4 leading-relaxed">{evaluation.campaign.targetAudience || '-'}</td>
                  </tr>
                  <tr>
                    <th className="py-3 px-4 bg-zinc-50 font-semibold text-zinc-700">Periode Kampanye</th>
                    <td className="py-3 px-4">
                      {evaluation.campaign.periodLabel ||
                        `${evaluation.campaign.startDate || '-'} s.d. ${evaluation.campaign.endDate || '-'}`}
                    </td>
                  </tr>
                  <tr>
                    <th className="py-3 px-4 bg-zinc-50 font-semibold text-zinc-700">Indikator Keberhasilan</th>
                    <td className="py-3 px-4 leading-relaxed">{evaluation.campaign.successCriteria || '-'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* BAB II */}
          <section className="space-y-5">
            <h3 className="text-base font-extrabold text-zinc-950 pb-2 border-b-2 border-zinc-950">
              BAB II. PENGUMPULAN DATA (OUTPUT, OUTTAKES, &amp; OUTCOMES)
            </h3>

            {[
              { title: '2.1 Data Output (Hasil Langsung Aktivitas Kampanye)', items: outputEntries },
              { title: '2.2 Data Outtakes (Respons & Pemahaman Audiens)', items: outtakesEntries },
              { title: '2.3 Data Outcomes (Perubahan Sikap, Opini & Dampak)', items: outcomesEntries },
            ].map((group) => (
              <div key={group.title} className="space-y-2 avoid-break">
                <h4 className="text-sm font-bold text-zinc-900">{group.title}</h4>
                <div className="overflow-x-auto border border-zinc-200 rounded-xl">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="bg-zinc-950 text-yellow-400">
                        <th className="py-2.5 px-3">Indikator</th>
                        <th className="py-2.5 px-3 text-right">Target</th>
                        <th className="py-2.5 px-3 text-right">Realisasi Aktual</th>
                        <th className="py-2.5 px-3">Sumber / Metode</th>
                        <th className="py-2.5 px-3">Catatan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                      {group.items.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-3 px-3 text-zinc-500 italic">
                            Tidak ada entri data pada kategori ini.
                          </td>
                        </tr>
                      ) : (
                        group.items.map((item) => (
                          <tr key={item.id}>
                            <td className="py-2.5 px-3 font-semibold text-zinc-950">{item.indicatorName}</td>
                            <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                              {item.targetValue !== null ? `${formatNumber(item.targetValue)} ${item.unit}` : '-'}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold">
                              {item.actualValue !== null ? `${formatNumber(item.actualValue)} ${item.unit}` : '-'}
                            </td>
                            <td className="py-2.5 px-3 text-zinc-700">{item.sourceMethod || '-'}</td>
                            <td className="py-2.5 px-3 text-zinc-600">{item.notes || '-'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

            {evaluation.documents.length > 0 && (
              <div className="rounded-xl bg-[#FAFAF8] border border-zinc-200 p-4 text-xs space-y-1.5">
                <p className="font-bold text-zinc-900">Dokumen Pendukung Terlampir:</p>
                <ul className="list-disc pl-5 space-y-1 text-zinc-700">
                  {evaluation.documents.map((doc) => (
                    <li key={doc.id}>
                      [{formatCategoryLabel(doc.category)}] {doc.fileName} (
                      {Math.max(1, Math.round(doc.fileSize / 1024))} KB)
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* BAB III */}
          <section className="space-y-4 avoid-break">
            <h3 className="text-base font-extrabold text-zinc-950 pb-2 border-b-2 border-zinc-950">
              BAB III. HASIL VALIDASI DATA
            </h3>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAFAF8] border border-zinc-200 p-4 text-xs">
              <div>
                <span className="text-zinc-500">Status Kelengkapan &amp; Validitas: </span>
                <strong className={validation.isValid ? 'text-emerald-700' : 'text-red-600'}>
                  {validation.isValid ? 'DATA VALID & LENGKAP' : 'DATA BELUM LENGKAP'}
                </strong>
              </div>
              <div className="font-mono tabular-nums font-bold text-zinc-950">
                {validation.passedCount} / {validation.totalChecks} Kriteria Terpenuhi ({validation.scorePercentage}%)
              </div>
            </div>

            <div className="overflow-x-auto border border-zinc-200 rounded-xl">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-100 text-zinc-700 border-b border-zinc-200">
                    <th className="py-2.5 px-3">Kriteria Pemeriksaan</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {validation.checks.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2.5 px-3 font-medium text-zinc-900">{c.label}</td>
                      <td className="py-2.5 px-3 font-semibold whitespace-nowrap">
                        <span className={c.passed ? 'text-emerald-700' : 'text-red-600'}>
                          {c.passed ? 'Valid' : 'Perlu Perhatian'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-zinc-600">
                        {c.passed ? 'Memenuhi standar kelengkapan dan format.' : c.missingDetails.join('; ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* BAB IV */}
          <section className="space-y-5 avoid-break">
            <h3 className="text-base font-extrabold text-zinc-950 pb-2 border-b-2 border-zinc-950">
              BAB IV. HASIL EVALUASI KPI
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xl border border-zinc-200 p-3.5 bg-[#FAFAF8]">
                <span className="text-zinc-500 block">Total KPI</span>
                <strong className="text-lg font-mono tabular-nums text-zinc-950">{kpiSummary.totalKpis}</strong>
              </div>
              <div className="rounded-xl border border-zinc-200 p-3.5 bg-[#FAFAF8]">
                <span className="text-zinc-500 block">KPI Tercapai</span>
                <strong className="text-lg font-mono tabular-nums text-emerald-700">{kpiSummary.achievedCount}</strong>
              </div>
              <div className="rounded-xl border border-zinc-200 p-3.5 bg-[#FAFAF8]">
                <span className="text-zinc-500 block">Tidak Tercapai</span>
                <strong className="text-lg font-mono tabular-nums text-red-600">{kpiSummary.notAchievedCount}</strong>
              </div>
              <div className="rounded-xl border border-zinc-950 p-3.5 bg-zinc-950 text-white">
                <span className="text-zinc-400 block">Rata-Rata Capaian</span>
                <strong className="text-lg font-mono tabular-nums text-yellow-400">
                  {kpiSummary.averageAchievement.toFixed(1)}%
                </strong>
              </div>
            </div>

            <div className="overflow-x-auto border border-zinc-200 rounded-xl">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-950 text-yellow-400">
                    <th className="py-2.5 px-3">Indikator KPI</th>
                    <th className="py-2.5 px-3">Kategori</th>
                    <th className="py-2.5 px-3 text-right">Target KPI</th>
                    <th className="py-2.5 px-3 text-right">Realisasi Aktual</th>
                    <th className="py-2.5 px-3 text-right">Selisih</th>
                    <th className="py-2.5 px-3 text-right">Persentase</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {kpiSummary.rows.map((r) => (
                    <tr key={r.kpiId}>
                      <td className="py-2.5 px-3 font-semibold text-zinc-950">{r.name}</td>
                      <td className="py-2.5 px-3">{formatCategoryLabel(r.category)}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                        {formatNumber(r.targetValue)} {r.unit}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold">
                        {formatNumber(r.actualValue)} {r.unit}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                        {r.difference >= 0 ? '+' : ''}
                        {formatNumber(r.difference)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold">
                        {r.achievementPercentage.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-3 font-bold">
                        <span className={r.status === 'tercapai' ? 'text-emerald-700' : 'text-red-600'}>
                          {r.status === 'tercapai' ? 'Tercapai' : 'Tidak Tercapai'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="h-64 w-full border border-zinc-200 rounded-xl p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#3f3f46' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#3f3f46' }} unit="%" />
                  <Tooltip formatter={(v) => [`${Number(v).toFixed(1)}%`, 'Pencapaian']} />
                  <ReferenceLine y={100} stroke="#09090b" strokeDasharray="4 4" />
                  <Bar dataKey="pencapaian" radius={[6, 6, 0, 0]} maxBarSize={44}>
                    {chartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.tercapai ? '#EAB308' : '#DC2626'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* BAB V */}
          <section className="space-y-4 avoid-break">
            <h3 className="text-base font-extrabold text-zinc-950 pb-2 border-b-2 border-zinc-950">
              BAB V. ANALISIS HASIL KAMPANYE{' '}
              {kpiSummary.overallAchieved
                ? '(FAKTOR KEBERHASILAN & TAKTIK TERBAIK)'
                : '(AKAR MASALAH & KEKURANGAN KAMPANYE)'}
            </h3>

            {kpiSummary.overallAchieved ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                {[
                  { label: '1. Faktor Keberhasilan Kampanye', val: evaluation.successAnalysis.successFactors },
                  { label: '2. Strategi Paling Efektif', val: evaluation.successAnalysis.effectiveStrategies },
                  { label: '3. Taktik Komunikasi Terbaik', val: evaluation.successAnalysis.bestTactics },
                  { label: '4. Analisis Keberhasilan Media Komunikasi', val: evaluation.successAnalysis.mediaAnalysis },
                  { label: '5. Penjelasan Respons Audiens', val: evaluation.successAnalysis.audienceResponse },
                  { label: '6. Pembelajaran dari Kampanye', val: evaluation.successAnalysis.keyLearnings },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-zinc-200 p-4 bg-[#FAFAF8]">
                    <p className="text-xs font-bold text-zinc-950 mb-1.5">{item.label}</p>
                    <p className="text-xs text-zinc-700 leading-relaxed whitespace-pre-line">
                      {item.val || '-'}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                {[
                  { label: '1. Indikator KPI yang Tidak Tercapai', val: evaluation.failureAnalysis.unachievedKpiSummary },
                  { label: '2. Penyebab Tidak Tercapainya KPI', val: evaluation.failureAnalysis.failureCauses },
                  { label: '3. Hambatan Kampanye', val: evaluation.failureAnalysis.campaignObstacles },
                  { label: '4. Kelemahan Strategi Komunikasi', val: evaluation.failureAnalysis.strategyWeaknesses },
                  { label: '5. Kekurangan Pelaksanaan Kampanye', val: evaluation.failureAnalysis.executionShortcomings },
                  { label: '6. Faktor Penyebab Kegagalan', val: evaluation.failureAnalysis.rootFailureFactors },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-zinc-200 p-4 bg-[#FAFAF8]">
                    <p className="text-xs font-bold text-zinc-950 mb-1.5">{item.label}</p>
                    <p className="text-xs text-zinc-700 leading-relaxed whitespace-pre-line">
                      {item.val || '-'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* BAB VI */}
          <section className="space-y-4 avoid-break">
            <h3 className="text-base font-extrabold text-zinc-950 pb-2 border-b-2 border-zinc-950">
              BAB VI. REKOMENDASI STRATEGIS
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: '1. Rekomendasi Strategi Kampanye Berikutnya', val: evaluation.recommendations.nextCampaignStrategy },
                { label: '2. Perbaikan Taktik Komunikasi', val: evaluation.recommendations.tacticImprovements },
                { label: '3. Rekomendasi Media Komunikasi', val: evaluation.recommendations.mediaRecommendations },
                { label: '4. Strategi Peningkatan Efektivitas Kampanye', val: evaluation.recommendations.effectivenessStrategy },
                { label: '5. Target KPI Kampanye Berikutnya', val: evaluation.recommendations.nextKpiTargets },
                { label: '6. Rencana Tindak Lanjut', val: evaluation.recommendations.followUpPlan },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-zinc-200 p-4 bg-[#FAFAF8]">
                  <p className="text-xs font-bold text-zinc-950 mb-1.5">{item.label}</p>
                  <p className="text-xs text-zinc-700 leading-relaxed whitespace-pre-line">
                    {item.val || '-'}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* BAB VII */}
          <section className="space-y-4 avoid-break">
            <h3 className="text-base font-extrabold text-zinc-950 pb-2 border-b-2 border-zinc-950">
              BAB VII. KESIMPULAN
            </h3>
            <div className="rounded-2xl border border-zinc-950 bg-zinc-950 text-white p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-800">
                <span className="text-xs text-zinc-400">Tingkat Efektivitas Kampanye</span>
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-yellow-400">
                  <CheckCircle2 className="w-4 h-4" />
                  {resolvedEffLevel}
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-yellow-400 mb-1">Ringkasan Hasil Evaluasi</p>
                <p className="text-xs text-zinc-200 leading-relaxed whitespace-pre-line">
                  {resolvedSummary}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold text-yellow-400 mb-1">Kesimpulan Akhir</p>
                <p className="text-xs text-zinc-200 leading-relaxed whitespace-pre-line">
                  {resolvedFinalConclusion}
                </p>
              </div>
            </div>
          </section>
        </div>
      </article>
    </div>
  );
}
