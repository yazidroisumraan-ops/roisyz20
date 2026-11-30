import {
  CampaignEvaluation,
  DataCategory,
  DataEntry,
  KpiComparisonRow,
  KpiEvaluationSummary,
  ValidationCheckItem,
  ValidationResult,
  WorkflowStage,
} from '../types/evaluation';

export const STAGE_ORDER: WorkflowStage[] = [
  'dashboard',
  'campaign_kpi',
  'data_collection',
  'validation',
  'kpi_evaluation',
  'analysis_success',
  'analysis_failure',
  'recommendations',
  'report',
  'completed',
];

export const FLOWCHART_STEPS: {
  id: WorkflowStage;
  stepNumber: string;
  shortLabel: string;
  title: string;
}[] = [
  { id: 'dashboard', stepNumber: '01', shortLabel: 'Mulai', title: 'Mulai & Dashboard' },
  { id: 'campaign_kpi', stepNumber: '02', shortLabel: 'Tujuan & KPI', title: 'Dokumen Tujuan & Target KPI' },
  { id: 'data_collection', stepNumber: '03', shortLabel: 'Pengumpulan Data', title: 'Data Output, Outtakes & Outcomes' },
  { id: 'validation', stepNumber: '04', shortLabel: 'Validasi Data', title: 'Pemeriksaan Kelengkapan & Validitas' },
  { id: 'kpi_evaluation', stepNumber: '05', shortLabel: 'Evaluasi KPI', title: 'Perbandingan Aktual vs Target & Keputusan' },
  { id: 'analysis_success', stepNumber: '7A', shortLabel: 'Analisis Sukses', title: 'Faktor Keberhasilan & Taktik Terbaik' },
  { id: 'analysis_failure', stepNumber: '7B', shortLabel: 'Akar Masalah', title: 'Identifikasi Masalah & Kekurangan' },
  { id: 'recommendations', stepNumber: '08', shortLabel: 'Rekomendasi', title: 'Rekomendasi Strategis ke Depan' },
  { id: 'report', stepNumber: '09', shortLabel: 'Laporan Akhir', title: 'Susun Laporan Evaluasi' },
  { id: 'completed', stepNumber: '10', shortLabel: 'Selesai', title: 'Evaluasi Selesai' },
];

export function formatCategoryLabel(category: DataCategory): string {
  switch (category) {
    case 'output':
      return 'Output';
    case 'outtakes':
      return 'Outtakes';
    case 'outcomes':
      return 'Outcomes';
  }
}

export function formatNumber(val: number, decimals = 1): string {
  if (Number.isInteger(val)) {
    return val.toLocaleString('id-ID');
  }
  return val.toLocaleString('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

export function runDataValidation(evaluation: CampaignEvaluation): ValidationResult {
  const checks: ValidationCheckItem[] = [];
  const { campaign, kpis, dataEntries, documents } = evaluation;

  // 1. Kelengkapan Identitas Kampanye
  const missingCampaignFields: string[] = [];
  if (!campaign.name.trim()) missingCampaignFields.push('Nama kampanye kehumasan');
  if (!campaign.organization.trim()) missingCampaignFields.push('Nama organisasi/instansi');
  if (!campaign.objective.trim()) missingCampaignFields.push('Tujuan kampanye');
  if (!campaign.targetAudience.trim()) missingCampaignFields.push('Sasaran/target audiens');
  if (!campaign.startDate || !campaign.endDate) {
    missingCampaignFields.push('Periode pelaksanaan (tanggal mulai & selesai)');
  } else if (new Date(campaign.endDate) < new Date(campaign.startDate)) {
    missingCampaignFields.push('Tanggal selesai tidak boleh lebih awal dari tanggal mulai');
  }
  if (!campaign.successCriteria.trim()) missingCampaignFields.push('Indikator keberhasilan kampanye');

  checks.push({
    id: 'campaign_identity',
    label: 'Kelengkapan Dokumen Tujuan & Identitas Kampanye',
    description: 'Memeriksa seluruh data wajib kampanye dan format periode pelaksanaan.',
    passed: missingCampaignFields.length === 0,
    severity: 'error',
    fixTargetStage: 'campaign_kpi',
    missingDetails: missingCampaignFields,
  });

  // 2. Kelengkapan Target KPI
  const invalidKpis: string[] = [];
  if (kpis.length === 0) {
    invalidKpis.push('Belum ada satupun Target KPI yang ditambahkan');
  } else {
    kpis.forEach((k, idx) => {
      if (!k.name.trim()) invalidKpis.push(`KPI #${idx + 1}: nama indikator kosong`);
      if (!k.unit.trim()) invalidKpis.push(`KPI "${k.name || idx + 1}": satuan kosong`);
      if (typeof k.targetValue !== 'number' || Number.isNaN(k.targetValue) || k.targetValue <= 0) {
        invalidKpis.push(`KPI "${k.name || idx + 1}": target KPI harus angka > 0`);
      }
    });
  }

  checks.push({
    id: 'kpi_targets',
    label: 'Definisi & Format Target Key Performance Indicator (KPI)',
    description: 'Memastikan minimal 1 KPI terdaftar dengan nilai target numerik positif (> 0).',
    passed: invalidKpis.length === 0,
    severity: 'error',
    fixTargetStage: 'campaign_kpi',
    missingDetails: invalidKpis,
  });

  // 3. Kelengkapan Data per Kategori (Output, Outtakes, Outcomes)
  const categories: { key: DataCategory; title: string }[] = [
    { key: 'output', title: 'Data Output (Hasil Langsung Aktivitas)' },
    { key: 'outtakes', title: 'Data Outtakes (Respons & Pemahaman Audiens)' },
    { key: 'outcomes', title: 'Data Outcomes (Perubahan Sikap & Dampak)' },
  ];

  categories.forEach(({ key, title }) => {
    const catEntries = dataEntries.filter((e) => e.category === key);
    const catIssues: string[] = [];
    if (catEntries.length === 0) {
      catIssues.push(`Belum ada data pada kategori ${formatCategoryLabel(key)}`);
    } else {
      catEntries.forEach((entry, idx) => {
        if (!entry.indicatorName.trim()) {
          catIssues.push(`Baris #${idx + 1}: nama indikator kosong`);
        }
        if (entry.actualValue === null || Number.isNaN(entry.actualValue) || entry.actualValue < 0) {
          catIssues.push(`"${entry.indicatorName || `Baris #${idx + 1}`}": realisasi aktual kosong atau bernilai negatif`);
        }
        if (!entry.unit.trim()) {
          catIssues.push(`"${entry.indicatorName || `Baris #${idx + 1}`}": satuan pengukuran belum diisi`);
        }
        if (!entry.sourceMethod.trim()) {
          catIssues.push(`"${entry.indicatorName || `Baris #${idx + 1}`}": sumber/metode pengumpulan data masih kosong`);
        }
      });
    }

    checks.push({
      id: `category_${key}`,
      label: title,
      description: `Memeriksa ketersediaan data dan kelengkapan kolom pada kategori ${formatCategoryLabel(key)}.`,
      passed: catIssues.length === 0,
      severity: 'error',
      fixTargetStage: 'data_collection',
      fixCategory: key,
      missingDetails: catIssues,
    });
  });

  // 4. Keterbandingan Target KPI dan Data Aktual
  const unmappedKpis: string[] = [];
  kpis.forEach((kpi) => {
    const matchingEntries = dataEntries.filter(
      (entry) =>
        entry.linkedKpiId === kpi.id ||
        entry.indicatorName.trim().toLowerCase() === kpi.name.trim().toLowerCase()
    );
    const hasValidActual = matchingEntries.some(
      (m) => m.actualValue !== null && !Number.isNaN(m.actualValue) && m.actualValue >= 0
    );
    if (!hasValidActual) {
      unmappedKpis.push(
        `KPI "${kpi.name}" (${formatCategoryLabel(kpi.category)}) belum memiliki data realisasi aktual yang valid`
      );
    }
  });

  checks.push({
    id: 'kpi_comparability',
    label: 'Keterbandingan Target KPI & Realisasi Aktual',
    description: 'Memverifikasi setiap Target KPI memiliki pasangan data aktual untuk perhitungan persentase pencapaian.',
    passed: kpis.length > 0 && unmappedKpis.length === 0,
    severity: 'error',
    fixTargetStage: 'data_collection',
    missingDetails: unmappedKpis,
  });

  // 5. Dokumen Pendukung (Required check or warning? Let's make it an informative check: passes if at least 1 doc or flagged clearly if 0 docs? Wait: prompt says "Apakah seluruh data wajib sudah diisi? Apakah data memiliki format yang benar? Apakah data target dan aktual dapat dibandingkan? Apakah terdapat kolom yang kosong?" Let's keep supporting docs as a non-blocking advisory warning if missing so users without files can still evaluate, while strongly encouraging upload!)
  checks.push({
    id: 'supporting_docs',
    label: 'Kelengkapan Dokumen / Bukti Pendukung',
    description: 'Pemeriksaan lampiran bukti pendukung (laporan media, rekap survei, atau tangkapan layar analitik).',
    passed: documents.length > 0,
    severity: 'warning',
    fixTargetStage: 'data_collection',
    missingDetails:
      documents.length === 0
        ? ['Belum ada dokumen pendukung yang diunggah (disarankan minimal 1 berkas bukti).']
        : [],
  });

  const mandatoryChecks = checks.filter((c) => c.severity === 'error');
  const passedMandatory = mandatoryChecks.filter((c) => c.passed).length;
  const passedCount = checks.filter((c) => c.passed).length;
  const isValid = passedMandatory === mandatoryChecks.length;
  const scorePercentage = Math.round((passedMandatory / mandatoryChecks.length) * 100);

  return {
    isValid,
    scorePercentage,
    passedCount,
    totalChecks: checks.length,
    checks,
    checkedAt: new Date().toISOString(),
  };
}

export function evaluateKpis(evaluation: CampaignEvaluation): KpiEvaluationSummary {
  const { kpis, dataEntries } = evaluation;
  const thresholdStandard = 100;

  const rows: KpiComparisonRow[] = kpis.map((kpi) => {
    const matched = dataEntries.filter(
      (e) =>
        e.linkedKpiId === kpi.id ||
        e.indicatorName.trim().toLowerCase() === kpi.name.trim().toLowerCase()
    );

    const actualValue = matched.reduce((acc, item) => {
      const val = typeof item.actualValue === 'number' && !Number.isNaN(item.actualValue) ? item.actualValue : 0;
      return matched.length === 1 ? val : acc + val;
    }, 0);

    const safeTarget = kpi.targetValue > 0 ? kpi.targetValue : 1;
    const achievementPercentage = Number(((actualValue / safeTarget) * 100).toFixed(2));
    const difference = Number((actualValue - kpi.targetValue).toFixed(2));
    const status = achievementPercentage >= thresholdStandard ? 'tercapai' : 'tidak_tercapai';

    return {
      kpiId: kpi.id,
      name: kpi.name,
      category: kpi.category,
      unit: kpi.unit,
      targetValue: kpi.targetValue,
      actualValue,
      difference,
      achievementPercentage,
      status,
      successIndicator: kpi.successIndicator,
    };
  });

  const totalKpis = rows.length;
  const achievedCount = rows.filter((r) => r.status === 'tercapai').length;
  const notAchievedCount = totalKpis - achievedCount;
  const averageAchievement =
    totalKpis > 0
      ? Number((rows.reduce((sum, r) => sum + r.achievementPercentage, 0) / totalKpis).toFixed(2))
      : 0;

  // Standar pencapaian 100%: Semua target KPI harus mencapai >= 100% agar dikategorikan Target KPI Tercapai
  const overallAchieved = totalKpis > 0 && achievedCount === totalKpis;
  const branch: 'success' | 'failure' = overallAchieved ? 'success' : 'failure';

  return {
    rows,
    totalKpis,
    achievedCount,
    notAchievedCount,
    averageAchievement,
    overallAchieved,
    thresholdStandard,
    branch,
  };
}

export function getEffectivenessLevel(summary: KpiEvaluationSummary): string {
  if (summary.totalKpis === 0) return 'Belum Dievaluasi';
  if (summary.overallAchieved && summary.averageAchievement >= 115) return 'Sangat Efektif';
  if (summary.overallAchieved) return 'Efektif';
  if (summary.averageAchievement >= 75) return 'Cukup Efektif (Perlu Perbaikan)';
  return 'Kurang Efektif';
}

export function buildCsvTemplate(evaluation: CampaignEvaluation): string {
  const header = 'kategori,indikator,target,realisasi_aktual,satuan,metode_sumber,catatan';
  const rows: string[] = [];

  evaluation.kpis.forEach((kpi) => {
    const existing = evaluation.dataEntries.find(
      (e) =>
        e.linkedKpiId === kpi.id ||
        e.indicatorName.trim().toLowerCase() === kpi.name.trim().toLowerCase()
    );
    const actual = existing?.actualValue ?? '';
    const source = existing?.sourceMethod || 'Monitoring & Survei Kampanye';
    const notes = existing?.notes || '';
    rows.push(
      `${kpi.category},"${kpi.name.replace(/"/g, '""')}",${kpi.targetValue},${actual},"${kpi.unit.replace(/"/g, '""')}","${source.replace(/"/g, '""')}","${notes.replace(/"/g, '""')}"`
    );
  });

  if (rows.length === 0) {
    rows.push('output,"Rilis Pers Terbit",20,22,"Artikel","Media Monitoring","Terbit di media nasional"');
    rows.push('outtakes,"Tingkat Pemahaman Pesan",80,84,"%","Survei Audiens","Post-campaign survey"');
    rows.push('outcomes,"Sentimen Positif Publik",75,79,"%","Social Listening","Analisis sentimen media sosial"');
  }

  return [header, ...rows].join('\n');
}

export function parseCsvToDataEntries(csvText: string, evaluation: CampaignEvaluation): DataEntry[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const parseCsvLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if ((ch === ',' || ch === ';') && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const entries: DataEntry[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length < 4) continue;
    const rawCat = cols[0].toLowerCase();
    const category: DataCategory =
      rawCat === 'outtakes' ? 'outtakes' : rawCat === 'outcomes' ? 'outcomes' : 'output';
    const indicatorName = cols[1] || `Indikator Impor #${i}`;
    const targetVal = cols[2] !== '' && !Number.isNaN(Number(cols[2])) ? Number(cols[2]) : null;
    const actualVal = cols[3] !== '' && !Number.isNaN(Number(cols[3])) ? Number(cols[3]) : null;
    const unit = cols[4] || 'Unit';
    const sourceMethod = cols[5] || 'Impor CSV Tools Tambahan';
    const notes = cols[6] || '';

    const linkedKpi = evaluation.kpis.find(
      (k) => k.name.trim().toLowerCase() === indicatorName.trim().toLowerCase()
    );

    entries.push({
      id: `entry_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 7)}`,
      category,
      linkedKpiId: linkedKpi?.id,
      indicatorName,
      targetValue: linkedKpi ? linkedKpi.targetValue : targetVal,
      actualValue: actualVal,
      unit: linkedKpi ? linkedKpi.unit : unit,
      sourceMethod,
      notes,
      updatedAt: new Date().toISOString(),
    });
  }

  return entries;
}
