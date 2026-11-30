import React, { useState } from 'react';
import { Check, Edit3, Plus, Trash2, X } from 'lucide-react';
import { DataCategory, KpiTarget } from '../types/evaluation';
import { formatCategoryLabel, formatNumber } from '../utils/kpiCalculator';

interface KpiFormProps {
  kpis: KpiTarget[];
  onChange: (updated: KpiTarget[]) => void;
  onNotify: (type: 'success' | 'error' | 'warning', title: string, message: string) => void;
}

const EMPTY_DRAFT = {
  name: '',
  category: 'output' as DataCategory,
  targetValue: '',
  unit: '%',
  successIndicator: '',
};

const INPUT_CLASS =
  'w-full px-3 py-2 text-sm rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-yellow-400/60 focus:border-zinc-950 transition-all';

export function KpiForm({ kpis, onChange, onNotify }: KpiFormProps) {
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState(EMPTY_DRAFT);

  const handleAddKpi = (e: React.FormEvent) => {
    e.preventDefault();
    const numericTarget = Number(draft.targetValue);
    if (!draft.name.trim()) {
      onNotify('error', 'Nama KPI Wajib Diisi', 'Masukkan nama indikator KPI terlebih dahulu.');
      return;
    }
    if (!draft.targetValue || Number.isNaN(numericTarget) || numericTarget <= 0) {
      onNotify('error', 'Target KPI Tidak Valid', 'Masukkan angka target KPI lebih dari 0.');
      return;
    }
    if (!draft.unit.trim()) {
      onNotify('error', 'Satuan Wajib Diisi', 'Masukkan satuan pengukuran KPI (misal: %, Artikel, Akun).');
      return;
    }

    const newKpi: KpiTarget = {
      id: `kpi_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: draft.name.trim(),
      category: draft.category,
      targetValue: numericTarget,
      unit: draft.unit.trim(),
      successIndicator:
        draft.successIndicator.trim() ||
        `Mencapai minimal ${formatNumber(numericTarget)} ${draft.unit.trim()} (100% target).`,
    };

    onChange([...kpis, newKpi]);
    setDraft(EMPTY_DRAFT);
    onNotify('success', 'Target KPI Ditambahkan', `Indikator "${newKpi.name}" berhasil ditambahkan.`);
  };

  const startEdit = (kpi: KpiTarget) => {
    setEditingId(kpi.id);
    setEditDraft({
      name: kpi.name,
      category: kpi.category,
      targetValue: String(kpi.targetValue),
      unit: kpi.unit,
      successIndicator: kpi.successIndicator,
    });
  };

  const saveEdit = (id: string) => {
    const numericTarget = Number(editDraft.targetValue);
    if (!editDraft.name.trim() || Number.isNaN(numericTarget) || numericTarget <= 0 || !editDraft.unit.trim()) {
      onNotify('error', 'Data KPI Tidak Valid', 'Pastikan nama KPI, angka target > 0, dan satuan sudah benar.');
      return;
    }

    onChange(
      kpis.map((item) =>
        item.id === id
          ? {
              ...item,
              name: editDraft.name.trim(),
              category: editDraft.category,
              targetValue: numericTarget,
              unit: editDraft.unit.trim(),
              successIndicator: editDraft.successIndicator.trim(),
            }
          : item
      )
    );
    setEditingId(null);
    onNotify('success', 'KPI Diperbarui', 'Perubahan indikator KPI telah disimpan.');
  };

  const handleDelete = (id: string) => {
    const target = kpis.find((k) => k.id === id);
    onChange(kpis.filter((k) => k.id !== id));
    onNotify('warning', 'KPI Dihapus', `Indikator "${target?.name || 'KPI'}" telah dihapus.`);
  };

  return (
    <div className="bg-white rounded-2xl border border-zinc-200/90 p-6 sm:p-7 space-y-6 shadow-[0_1px_2px_rgba(9,9,11,0.04)]">
      <div className="border-b border-zinc-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-zinc-950">
            Target Key Performance Indicator (KPI) Kampanye
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Tambahkan indikator terukur pada kategori Output, Outtakes, dan Outcomes. Standar kelulusan KPI adalah pencapaian 100%.
          </p>
        </div>
        <span className="font-mono tabular-nums text-xs font-bold px-3 py-1.5 rounded-lg bg-zinc-950 text-yellow-400 self-start sm:self-auto">
          {kpis.length} Indikator KPI
        </span>
      </div>

      {/* Form Tambah KPI Baru */}
      <form onSubmit={handleAddKpi} className="rounded-xl bg-[#FAFAF8] border border-zinc-200/80 p-4 sm:p-5 space-y-4">
        <p className="text-xs font-bold text-zinc-950">Tambah Indikator KPI Baru</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
          <div className="lg:col-span-4">
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Nama Indikator KPI <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder="Contoh: Publikasi Siaran Pers"
              className={INPUT_CLASS}
            />
          </div>

          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Kategori</label>
            <select
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value as DataCategory })}
              className={INPUT_CLASS}
            >
              <option value="output">Output (Hasil Aktivitas)</option>
              <option value="outtakes">Outtakes (Respons &amp; Pemahaman)</option>
              <option value="outcomes">Outcomes (Dampak &amp; Perilaku)</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Target Angka <span className="text-red-600">*</span>
            </label>
            <input
              type="number"
              min="0.01"
              step="any"
              value={draft.targetValue}
              onChange={(e) => setDraft({ ...draft, targetValue: e.target.value })}
              placeholder="100"
              className={`${INPUT_CLASS} font-mono tabular-nums`}
            />
          </div>

          <div className="lg:col-span-3">
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Satuan <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={draft.unit}
              onChange={(e) => setDraft({ ...draft, unit: e.target.value })}
              placeholder="%, Artikel, Akun, Peserta"
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-9">
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Keterangan Indikator Keberhasilan
            </label>
            <input
              type="text"
              value={draft.successIndicator}
              onChange={(e) => setDraft({ ...draft, successIndicator: e.target.value })}
              placeholder="Opsional: penjelasan kriteria tercapainya KPI ini"
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3 flex items-end">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 active:scale-[0.99] text-yellow-400 font-bold text-sm transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Tambah KPI</span>
            </button>
          </div>
        </div>
      </form>

      {/* Daftar KPI Terdaftar */}
      {kpis.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 p-8 text-center">
          <p className="text-sm font-semibold text-zinc-800">Belum Ada Target KPI</p>
          <p className="text-xs text-zinc-500 mt-1">
            Gunakan formulir di atas untuk menambahkan minimal 1 Target KPI sebelum melanjutkan ke pengumpulan data.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-zinc-200 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50/80 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                <th className="py-3 px-4">Indikator KPI</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4 text-right">Target KPI</th>
                <th className="py-3 px-4">Indikator Keberhasilan</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-sm">
              {kpis.map((kpi) => {
                const isEditing = editingId === kpi.id;
                if (isEditing) {
                  return (
                    <tr key={kpi.id} className="bg-yellow-50/70">
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={editDraft.name}
                          onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-zinc-300 bg-white"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <select
                          value={editDraft.category}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, category: e.target.value as DataCategory })
                          }
                          className="w-full px-2 py-1.5 text-xs rounded-lg border border-zinc-300 bg-white"
                        >
                          <option value="output">Output</option>
                          <option value="outtakes">Outtakes</option>
                          <option value="outcomes">Outcomes</option>
                        </select>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-1.5 justify-end">
                          <input
                            type="number"
                            step="any"
                            value={editDraft.targetValue}
                            onChange={(e) => setEditDraft({ ...editDraft, targetValue: e.target.value })}
                            className="w-20 px-2 py-1.5 text-xs rounded-lg border border-zinc-300 bg-white text-right font-mono"
                          />
                          <input
                            type="text"
                            value={editDraft.unit}
                            onChange={(e) => setEditDraft({ ...editDraft, unit: e.target.value })}
                            className="w-16 px-2 py-1.5 text-xs rounded-lg border border-zinc-300 bg-white"
                          />
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={editDraft.successIndicator}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, successIndicator: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-zinc-300 bg-white"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => saveEdit(kpi.id)}
                            className="p-1.5 rounded-lg bg-zinc-950 text-yellow-400 hover:bg-zinc-800 cursor-pointer"
                            aria-label="Simpan perubahan"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="p-1.5 rounded-lg border border-zinc-300 text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                            aria-label="Batal edit"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={kpi.id} className="hover:bg-zinc-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-zinc-950">{kpi.name}</td>
                    <td className="py-3.5 px-4 text-xs text-zinc-700 font-medium whitespace-nowrap">
                      {formatCategoryLabel(kpi.category)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-zinc-950 whitespace-nowrap">
                      {formatNumber(kpi.targetValue)} {kpi.unit}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-zinc-600">{kpi.successIndicator || '-'}</td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(kpi)}
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                          aria-label="Edit KPI"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(kpi.id)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          aria-label="Hapus KPI"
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
    </div>
  );
}
