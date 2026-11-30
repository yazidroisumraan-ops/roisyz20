import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Edit3,
  FileUp,
  Paperclip,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import {
  CampaignEvaluation,
  DataCategory,
  DataEntry,
  SupportingDocument,
} from '../types/evaluation';
import {
  buildCsvTemplate,
  formatCategoryLabel,
  formatNumber,
  parseCsvToDataEntries,
} from '../utils/kpiCalculator';

interface DataCollectionProps {
  evaluation: CampaignEvaluation;
  initialCategory?: DataCategory;
  openPullToolsInitially?: boolean;
  onUpdate: (partial: Partial<CampaignEvaluation>) => void;
  onSaveAndStay: () => void;
  onSaveAndContinue: () => void;
  onBackStep: () => void;
  onNotify: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

const CATEGORY_META: Record<
  DataCategory,
  { title: string; subtitle: string; examples: string }
> = {
  output: {
    title: 'Output (Hasil Langsung Aktivitas)',
    subtitle: 'Data hasil langsung dari aktivitas produksi dan distribusi komunikasi kampanye.',
    examples: 'Contoh: Siaran pers terbit, konten media sosial, jumlah event, liputan media.',
  },
  outtakes: {
    title: 'Outtakes (Respons & Pemahaman Audiens)',
    subtitle: 'Data mengenai perhatian, interaksi, keterlibatan, dan pemahaman audiens atas pesan kampanye.',
    examples: 'Contoh: Jangkauan (reach), impresi, tingkat pemahaman pesan, rasio klik/interaksi.',
  },
  outcomes: {
    title: 'Outcomes (Perubahan Sikap, Opini & Dampak)',
    subtitle: 'Data perubahan sikap, opini, kepercayaan, perilaku, atau dampak nyata terhadap audiens.',
    examples: 'Contoh: Sentimen publik positif, adopsi perilaku baru, peningkatan kepercayaan.',
  },
};

const INPUT_CLASS =
  'w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-yellow-400/60 focus:border-zinc-950 transition-all';

export function DataCollection({
  evaluation,
  initialCategory = 'output',
  openPullToolsInitially = false,
  onUpdate,
  onSaveAndStay,
  onSaveAndContinue,
  onBackStep,
  onNotify,
}: DataCollectionProps) {
  const [activeCategory, setActiveCategory] = useState<DataCategory>(initialCategory);
  const [showPullTools, setShowPullTools] = useState<boolean>(openPullToolsInitially);

  const [formState, setFormState] = useState({
    linkedKpiId: '',
    indicatorName: '',
    targetValue: '',
    actualValue: '',
    unit: '%',
    sourceMethod: '',
    notes: '',
  });

  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [editEntryDraft, setEditEntryDraft] = useState({
    indicatorName: '',
    targetValue: '',
    actualValue: '',
    unit: '',
    sourceMethod: '',
    notes: '',
  });

  const categoryKpis = useMemo(
    () => evaluation.kpis.filter((k) => k.category === activeCategory),
    [evaluation.kpis, activeCategory]
  );

  const categoryEntries = useMemo(
    () => evaluation.dataEntries.filter((e) => e.category === activeCategory),
    [evaluation.dataEntries, activeCategory]
  );

  const categoryDocs = useMemo(
    () => evaluation.documents.filter((d) => d.category === activeCategory),
    [evaluation.documents, activeCategory]
  );

  const unlinkedKpisCount = useMemo(() => {
    return evaluation.kpis.filter((kpi) => {
      return !evaluation.dataEntries.some(
        (e) =>
          e.linkedKpiId === kpi.id ||
          e.indicatorName.trim().toLowerCase() === kpi.name.trim().toLowerCase()
      );
    }).length;
  }, [evaluation.kpis, evaluation.dataEntries]);

  const handleSelectLinkedKpi = (kpiId: string) => {
    if (!kpiId) {
      setFormState((prev) => ({ ...prev, linkedKpiId: '' }));
      return;
    }
    const found = evaluation.kpis.find((k) => k.id === kpiId);
    if (found) {
      setFormState((prev) => ({
        ...prev,
        linkedKpiId: found.id,
        indicatorName: found.name,
        targetValue: String(found.targetValue),
        unit: found.unit,
      }));
    }
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.indicatorName.trim()) {
      onNotify('error', 'Indikator Kosong', 'Isi nama indikator data terlebih dahulu.');
      return;
    }
    const actualNum = formState.actualValue !== '' ? Number(formState.actualValue) : null;
    if (actualNum === null || Number.isNaN(actualNum) || actualNum < 0) {
      onNotify('error', 'Realisasi Tidak Valid', 'Masukkan nilai realisasi aktual berupa angka >= 0.');
      return;
    }
    if (!formState.unit.trim() || !formState.sourceMethod.trim()) {
      onNotify('error', 'Kolom Wajib Kosong', 'Satuan dan metode/sumber pengumpulan data wajib diisi.');
      return;
    }

    const targetNum =
      formState.targetValue !== '' && !Number.isNaN(Number(formState.targetValue))
        ? Number(formState.targetValue)
        : null;

    const newEntry: DataEntry = {
      id: `entry_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      category: activeCategory,
      linkedKpiId: formState.linkedKpiId || undefined,
      indicatorName: formState.indicatorName.trim(),
      targetValue: targetNum,
      actualValue: actualNum,
      unit: formState.unit.trim(),
      sourceMethod: formState.sourceMethod.trim(),
      notes: formState.notes.trim(),
      updatedAt: new Date().toISOString(),
    };

    onUpdate({ dataEntries: [...evaluation.dataEntries, newEntry] });
    setFormState({
      linkedKpiId: '',
      indicatorName: '',
      targetValue: '',
      actualValue: '',
      unit: '%',
      sourceMethod: '',
      notes: '',
    });
    onNotify(
      'success',
      'Data Ditambahkan',
      `Indikator "${newEntry.indicatorName}" tersimpan di kategori ${formatCategoryLabel(activeCategory)}.`
    );
  };

  const startEditEntry = (entry: DataEntry) => {
    setEditingEntryId(entry.id);
    setEditEntryDraft({
      indicatorName: entry.indicatorName,
      targetValue: entry.targetValue !== null ? String(entry.targetValue) : '',
      actualValue: entry.actualValue !== null ? String(entry.actualValue) : '',
      unit: entry.unit,
      sourceMethod: entry.sourceMethod,
      notes: entry.notes,
    });
  };

  const saveEditEntry = (id: string) => {
    const actualNum = editEntryDraft.actualValue !== '' ? Number(editEntryDraft.actualValue) : null;
    if (
      !editEntryDraft.indicatorName.trim() ||
      actualNum === null ||
      Number.isNaN(actualNum) ||
      actualNum < 0 ||
      !editEntryDraft.unit.trim() ||
      !editEntryDraft.sourceMethod.trim()
    ) {
      onNotify(
        'error',
        'Perubahan Tidak Valid',
        'Pastikan nama indikator, realisasi angka (>= 0), satuan, dan sumber data terisi.'
      );
      return;
    }

    const targetNum =
      editEntryDraft.targetValue !== '' && !Number.isNaN(Number(editEntryDraft.targetValue))
        ? Number(editEntryDraft.targetValue)
        : null;

    onUpdate({
      dataEntries: evaluation.dataEntries.map((item) =>
        item.id === id
          ? {
              ...item,
              indicatorName: editEntryDraft.indicatorName.trim(),
              targetValue: targetNum,
              actualValue: actualNum,
              unit: editEntryDraft.unit.trim(),
              sourceMethod: editEntryDraft.sourceMethod.trim(),
              notes: editEntryDraft.notes.trim(),
              updatedAt: new Date().toISOString(),
            }
          : item
      ),
    });
    setEditingEntryId(null);
    onNotify('success', 'Data Diperbarui', 'Perubahan data realisasi berhasil disimpan.');
  };

  const deleteEntry = (id: string) => {
    onUpdate({ dataEntries: evaluation.dataEntries.filter((e) => e.id !== id) });
    onNotify('warning', 'Data Dihapus', 'Baris indikator data telah dihapus.');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const docBase: SupportingDocument = {
        id: `doc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        category: activeCategory,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type || 'application/octet-stream',
        uploadedAt: new Date().toISOString(),
      };

      if (file.size <= 1024 * 1024) {
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : undefined;
          onUpdate({
            documents: [...evaluation.documents, { ...docBase, dataUrl }],
          });
        };
        reader.readAsDataURL(file);
      } else {
        onUpdate({
          documents: [...evaluation.documents, docBase],
        });
      }
    });

    onNotify('success', 'Dokumen Diunggah', `${files.length} berkas pendukung berhasil ditambahkan.`);
    e.target.value = '';
  };

  const deleteDocument = (docId: string) => {
    onUpdate({ documents: evaluation.documents.filter((d) => d.id !== docId) });
    onNotify('warning', 'Dokumen Dihapus', 'Berkas pendukung telah dihapus.');
  };

  const handleSyncMissingKpis = () => {
    const missing = evaluation.kpis.filter((kpi) => {
      return !evaluation.dataEntries.some(
        (e) =>
          e.linkedKpiId === kpi.id ||
          e.indicatorName.trim().toLowerCase() === kpi.name.trim().toLowerCase()
      );
    });

    if (missing.length === 0) {
      onNotify('info', 'Semua KPI Sudah Tersinkron', 'Seluruh target KPI sudah memiliki baris data di formulir.');
      return;
    }

    const generated: DataEntry[] = missing.map((kpi) => ({
      id: `entry_sync_${kpi.id}_${Date.now()}`,
      category: kpi.category,
      linkedKpiId: kpi.id,
      indicatorName: kpi.name,
      targetValue: kpi.targetValue,
      actualValue: null,
      unit: kpi.unit,
      sourceMethod: '',
      notes: 'Tarik otomatis dari Target KPI — silakan isi realisasi aktual & sumber data.',
      updatedAt: new Date().toISOString(),
    }));

    onUpdate({ dataEntries: [...evaluation.dataEntries, ...generated] });
    setActiveCategory(missing[0].category);
    onNotify(
      'success',
      'Indikator KPI Ditarik',
      `${generated.length} indikator KPI ditambahkan ke tab masing-masing. Lengkapi nilai realisasi aktualnya.`
    );
  };

  const handleDownloadCsvTemplate = () => {
    const csv = buildCsvTemplate(evaluation);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'template-data-evaluasi-pr.csv';
    link.click();
    URL.revokeObjectURL(url);
    onNotify('success', 'Template CSV Diunduh', 'Isi kolom realisasi pada file CSV lalu unggah kembali.');
  };

  const handleImportCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const imported = parseCsvToDataEntries(text, evaluation);
      if (imported.length === 0) {
        onNotify(
          'error',
          'Gagal Membaca CSV',
          'Pastikan format CSV sesuai template (kategori,indikator,target,realisasi_aktual,satuan,metode_sumber,catatan).'
        );
        return;
      }

      const updatedEntries = [...evaluation.dataEntries];
      imported.forEach((imp) => {
        const idx = updatedEntries.findIndex(
          (ex) =>
            ex.category === imp.category &&
            ex.indicatorName.trim().toLowerCase() === imp.indicatorName.trim().toLowerCase()
        );
        if (idx >= 0) {
          updatedEntries[idx] = { ...imp, id: updatedEntries[idx].id };
        } else {
          updatedEntries.push(imp);
        }
      });

      onUpdate({ dataEntries: updatedEntries });
      onNotify(
        'success',
        'Tarik Data CSV Berhasil',
        `${imported.length} baris data berhasil ditarik ke kategori Output, Outtakes, dan Outcomes.`
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const countsByCat = {
    output: evaluation.dataEntries.filter((e) => e.category === 'output').length,
    outtakes: evaluation.dataEntries.filter((e) => e.category === 'outtakes').length,
    outcomes: evaluation.dataEntries.filter((e) => e.category === 'outcomes').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-amber-700">Tahap 03 · Pengumpulan Bukti &amp; Metrik</p>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-950 tracking-tight mt-0.5">
            Kumpulkan Data Output, Outtakes, &amp; Outcomes
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowPullTools((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              showPullTools
                ? 'bg-zinc-950 text-yellow-400 shadow-xs'
                : 'bg-yellow-400 hover:bg-yellow-300 text-zinc-950'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Tools Tambahan Tarik Data</span>
          </button>
          <button
            type="button"
            onClick={onBackStep}
            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-600 hover:text-zinc-950 whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Tahap 02</span>
          </button>
        </div>
      </div>

      {/* Tools Tambahan untuk Tarik Data Baru */}
      {showPullTools && (
        <div className="rounded-2xl bg-obsidian-grid text-white border border-zinc-800 p-6 space-y-5 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-yellow-400">
                Tools Tambahan untuk Tarik Data Baru
              </p>
              <h2 className="text-base font-bold text-white mt-0.5">
                Lengkapi Data yang Kosong atau Impor Data Lapangan Secara Cepat
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Gunakan fitur ini apabila hasil validasi menyatakan data belum lengkap atau Anda memiliki rekap metrik dalam berkas CSV.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPullTools(false)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 cursor-pointer"
              aria-label="Tutup panel tools tambahan"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-4 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-xs font-bold text-white">1. Tarik Target KPI Belum Terisi</h3>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Buat baris input otomatis untuk {unlinkedKpisCount} target KPI yang belum memiliki catatan realisasi aktual.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSyncMissingKpis}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-bold text-xs transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Tarik KPI ke Formulir ({unlinkedKpisCount})</span>
              </button>
            </div>

            <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-4 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-xs font-bold text-white">2. Unduh Template CSV Data PR</h3>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Unduh format spreadsheet yang sudah terhubung dengan indikator KPI kampanye Anda.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadCsvTemplate}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 font-semibold text-xs transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-yellow-400" />
                <span>Unduh Template CSV</span>
              </button>
            </div>

            <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-4 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-xs font-bold text-white">3. Impor Data CSV Baru</h3>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Unggah file CSV hasil monitoring media atau survei untuk langsung mengisi Output, Outtakes, dan Outcomes.
                </p>
              </div>
              <label className="cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-yellow-400 border border-yellow-400/40 font-semibold text-xs transition-colors">
                <FileUp className="w-3.5 h-3.5" />
                <span>Pilih &amp; Tarik File CSV</span>
                <input type="file" accept=".csv,text/csv" onChange={handleImportCsv} className="hidden" />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* 3-Category Segmented Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {(['output', 'outtakes', 'outcomes'] as DataCategory[]).map((cat) => {
          const isSelected = activeCategory === cat;
          const count = countsByCat[cat];
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setActiveCategory(cat);
                setFormState({
                  linkedKpiId: '',
                  indicatorName: '',
                  targetValue: '',
                  actualValue: '',
                  unit: '%',
                  sourceMethod: '',
                  notes: '',
                });
              }}
              className={`text-left p-5 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-zinc-950 text-white border-zinc-950 shadow-sm'
                  : 'bg-white text-zinc-900 border-zinc-200/90 hover:border-zinc-300 shadow-[0_1px_2px_rgba(9,9,11,0.04)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-xs font-extrabold uppercase tracking-wider ${
                    isSelected ? 'text-yellow-400' : 'text-zinc-500'
                  }`}
                >
                  {formatCategoryLabel(cat)}
                </span>
                <span
                  className={`font-mono tabular-nums text-xs font-bold px-2.5 py-0.5 rounded-md ${
                    isSelected ? 'bg-yellow-400 text-zinc-950' : 'bg-zinc-100 text-zinc-800'
                  }`}
                >
                  {count} Data
                </span>
              </div>
              <p className={`text-xs mt-2 leading-relaxed ${isSelected ? 'text-zinc-300' : 'text-zinc-500'}`}>
                {CATEGORY_META[cat].subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Category Input & Table */}
      <div className="bg-white rounded-2xl border border-zinc-200/90 p-6 sm:p-7 space-y-6 shadow-[0_1px_2px_rgba(9,9,11,0.04)]">
        <div className="border-b border-zinc-100 pb-4">
          <h2 className="text-base font-bold text-zinc-950">{CATEGORY_META[activeCategory].title}</h2>
          <p className="text-xs text-zinc-500 mt-1">{CATEGORY_META[activeCategory].examples}</p>
        </div>

        {/* Form Input Data / Penambahan Indikator */}
        <form onSubmit={handleAddEntry} className="rounded-xl bg-[#FAFAF8] border border-zinc-200/80 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="text-xs font-bold text-zinc-950">
              Tambah Indikator Data {formatCategoryLabel(activeCategory)}
            </p>
            {categoryKpis.length > 0 && (
              <div className="flex items-center gap-2">
                <label className="text-xs text-zinc-600 font-medium whitespace-nowrap">Hubungkan KPI:</label>
                <select
                  value={formState.linkedKpiId}
                  onChange={(e) => handleSelectLinkedKpi(e.target.value)}
                  className="px-3 py-1.5 text-xs rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-yellow-400/60 max-w-xs"
                >
                  <option value="">-- Indikator Baru / Non-KPI --</option>
                  {categoryKpis.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.name} (Target: {formatNumber(k.targetValue)} {k.unit})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
            <div className="lg:col-span-4">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Nama Indikator <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={formState.indicatorName}
                onChange={(e) => setFormState({ ...formState, indicatorName: e.target.value })}
                placeholder="Nama indikator metrik"
                className={INPUT_CLASS}
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Target (Opsional)</label>
              <input
                type="number"
                step="any"
                value={formState.targetValue}
                onChange={(e) => setFormState({ ...formState, targetValue: e.target.value })}
                placeholder="0"
                className={`${INPUT_CLASS} font-mono tabular-nums`}
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Realisasi Aktual <span className="text-red-600">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={formState.actualValue}
                onChange={(e) => setFormState({ ...formState, actualValue: e.target.value })}
                placeholder="0"
                className={`${INPUT_CLASS} font-mono tabular-nums`}
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Satuan <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={formState.unit}
                onChange={(e) => setFormState({ ...formState, unit: e.target.value })}
                placeholder="%, Artikel, Akun"
                className={INPUT_CLASS}
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Sumber / Metode <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={formState.sourceMethod}
                onChange={(e) => setFormState({ ...formState, sourceMethod: e.target.value })}
                placeholder="Survei / Analytics"
                className={INPUT_CLASS}
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-9">
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Catatan / Keterangan Tambahan
              </label>
              <input
                type="text"
                value={formState.notes}
                onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
                placeholder="Ringkasan temuan atau konteks pengukuran"
                className={INPUT_CLASS}
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex items-end">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 active:scale-[0.99] text-yellow-400 font-bold text-sm transition-all cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Simpan Indikator</span>
              </button>
            </div>
          </div>
        </form>

        {/* Tabel Data Kategori */}
        {categoryEntries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 p-8 text-center">
            <p className="text-sm font-semibold text-zinc-800">
              Belum Ada Data {formatCategoryLabel(activeCategory)}
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              Tambahkan indikator menggunakan formulir di atas atau gunakan tombol Tools Tambahan Tarik Data.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-zinc-200 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50/80 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Indikator</th>
                  <th className="py-3 px-4 text-right">Target</th>
                  <th className="py-3 px-4 text-right">Realisasi Aktual</th>
                  <th className="py-3 px-4">Sumber / Metode</th>
                  <th className="py-3 px-4">Catatan</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-sm">
                {categoryEntries.map((entry) => {
                  const isEditing = editingEntryId === entry.id;
                  const needsCompletion =
                    entry.actualValue === null || !entry.sourceMethod.trim() || !entry.unit.trim();

                  if (isEditing) {
                    return (
                      <tr key={entry.id} className="bg-yellow-50/70">
                        <td className="py-2.5 px-3">
                          <input
                            type="text"
                            value={editEntryDraft.indicatorName}
                            onChange={(e) =>
                              setEditEntryDraft({ ...editEntryDraft, indicatorName: e.target.value })
                            }
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-zinc-300 bg-white"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            step="any"
                            value={editEntryDraft.targetValue}
                            onChange={(e) =>
                              setEditEntryDraft({ ...editEntryDraft, targetValue: e.target.value })
                            }
                            className="w-20 px-2.5 py-1.5 text-xs rounded-lg border border-zinc-300 bg-white text-right font-mono"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-1 justify-end">
                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={editEntryDraft.actualValue}
                              onChange={(e) =>
                                setEditEntryDraft({ ...editEntryDraft, actualValue: e.target.value })
                              }
                              className="w-20 px-2.5 py-1.5 text-xs rounded-lg border border-zinc-300 bg-white text-right font-mono"
                            />
                            <input
                              type="text"
                              value={editEntryDraft.unit}
                              onChange={(e) =>
                                setEditEntryDraft({ ...editEntryDraft, unit: e.target.value })
                              }
                              className="w-16 px-2.5 py-1.5 text-xs rounded-lg border border-zinc-300 bg-white"
                            />
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="text"
                            value={editEntryDraft.sourceMethod}
                            onChange={(e) =>
                              setEditEntryDraft({ ...editEntryDraft, sourceMethod: e.target.value })
                            }
                            placeholder="Sumber data"
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-zinc-300 bg-white"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="text"
                            value={editEntryDraft.notes}
                            onChange={(e) =>
                              setEditEntryDraft({ ...editEntryDraft, notes: e.target.value })
                            }
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-zinc-300 bg-white"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => saveEditEntry(entry.id)}
                              className="p-1.5 rounded-lg bg-zinc-950 text-yellow-400 hover:bg-zinc-800 cursor-pointer"
                              aria-label="Simpan"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingEntryId(null)}
                              className="p-1.5 rounded-lg border border-zinc-300 text-zinc-600 cursor-pointer"
                              aria-label="Batal"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr
                      key={entry.id}
                      className={needsCompletion ? 'bg-red-50/50' : 'hover:bg-zinc-50/80 transition-colors'}
                    >
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-zinc-950">{entry.indicatorName}</div>
                        {entry.linkedKpiId && (
                          <span className="text-[11px] font-semibold text-amber-700">
                            Terhubung ke Target KPI
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-zinc-600 whitespace-nowrap">
                        {entry.targetValue !== null ? `${formatNumber(entry.targetValue)} ${entry.unit}` : '-'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold whitespace-nowrap">
                        {entry.actualValue !== null ? (
                          <span className="text-zinc-950">
                            {formatNumber(entry.actualValue)} {entry.unit}
                          </span>
                        ) : (
                          <span className="text-red-600 text-xs">Belum Diisi</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-700">
                        {entry.sourceMethod || <span className="text-red-600 font-semibold">Kosong</span>}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-500 max-w-xs truncate">
                        {entry.notes || '-'}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEditEntry(entry)}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 cursor-pointer"
                            aria-label="Edit data"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteEntry(entry.id)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            aria-label="Hapus data"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Upload Dokumen Pendukung */}
        <div className="pt-4 border-t border-zinc-200/80 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-zinc-950">
                Dokumen Pendukung ({formatCategoryLabel(activeCategory)})
              </h3>
              <p className="text-xs text-zinc-500">
                Unggah bukti pendukung seperti PDF media clipping, rekap Excel/CSV, atau tangkapan layar analitik.
              </p>
            </div>
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 font-semibold text-xs transition-colors self-start sm:self-auto">
              <FileUp className="w-4 h-4 text-zinc-700" />
              <span>Upload Dokumen</span>
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.png,.jpg,.jpeg"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {categoryDocs.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {categoryDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-zinc-200 bg-[#FAFAF8]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Paperclip className="w-4 h-4 text-zinc-500 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-zinc-900 truncate">{doc.fileName}</p>
                      <p className="text-[11px] text-zinc-500 font-mono tabular-nums">
                        {Math.max(1, Math.round(doc.fileSize / 1024))} KB
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {doc.dataUrl && (
                      <a
                        href={doc.dataUrl}
                        download={doc.fileName}
                        className="p-1.5 rounded-lg text-zinc-600 hover:text-zinc-950 hover:bg-zinc-200"
                        aria-label="Unduh dokumen"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteDocument(doc.id)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      aria-label="Hapus dokumen"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Save & Continue */}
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
          <span>Lanjutkan ke Validasi Data</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
