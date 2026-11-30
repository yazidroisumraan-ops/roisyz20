import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CampaignEvaluation, KpiEvaluationSummary, ValidationResult } from '../types/evaluation';
import { formatCategoryLabel, formatNumber, getEffectivenessLevel } from './kpiCalculator';

interface AutoTableDoc extends jsPDF {
  lastAutoTable?: { finalY: number };
}

export function generateEvaluationPdf(
  evaluation: CampaignEvaluation,
  validation: ValidationResult,
  kpiSummary: KpiEvaluationSummary
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' }) as AutoTableDoc;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 20) {
      doc.addPage();
      y = 20;
    }
  };

  const addChapterTitle = (title: string) => {
    ensureSpace(16);
    doc.setFillColor(17, 17, 19);
    doc.rect(margin, y, contentWidth, 8.5, 'F');
    doc.setFillColor(250, 204, 21);
    doc.rect(margin, y, 3, 8.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(250, 204, 21);
    doc.text(title, margin + 6, y + 5.8);
    y += 12;
    doc.setTextColor(24, 24, 27);
  };

  const addFieldBlock = (label: string, value: string) => {
    const cleanVal = value?.trim() || '-';
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    const labelLines = doc.splitTextToSize(label, contentWidth);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const valLines = doc.splitTextToSize(cleanVal, contentWidth);

    ensureSpace((labelLines.length + valLines.length) * 4.8 + 5);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(24, 24, 27);
    doc.text(labelLines, margin, y);
    y += labelLines.length * 4.5;

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(63, 63, 70);
    doc.text(valLines, margin, y);
    y += valLines.length * 4.6 + 3.5;
  };

  // Header Banner
  doc.setFillColor(9, 9, 11);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(250, 204, 21);
  doc.rect(0, 34, pageWidth, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(250, 204, 21);
  doc.text('PR CAMPAIGN EVALUATION SYSTEM', margin, 12);

  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('LAPORAN AKHIR EVALUASI KAMPANYE KEHUMASAN', margin, 20.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(212, 212, 216);
  const campaignTitleLine = doc.splitTextToSize(
    `${evaluation.campaign.name || 'Kampanye Tanpa Judul'} — ${evaluation.campaign.organization || '-'}`,
    contentWidth
  );
  doc.text(campaignTitleLine[0], margin, 28);

  y = 44;

  // Metadata Strip
  doc.setFontSize(8.5);
  doc.setTextColor(82, 82, 91);
  const reportDate = evaluation.reportConclusion.reportDate || new Date().toISOString().slice(0, 10);
  const evaluator = evaluation.reportConclusion.evaluatorName || 'Tim Evaluasi Kehumasan';
  doc.text(`Tanggal Laporan: ${reportDate}   |   Penyusun: ${evaluator}`, margin, y);
  y += 8;

  // BAB I
  addChapterTitle('BAB I. IDENTITAS KAMPANYE');
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 3, textColor: [24, 24, 27], lineColor: [228, 228, 231] },
    columnStyles: {
      0: { cellWidth: 48, fontStyle: 'bold', fillColor: [250, 250, 249] },
      1: { cellWidth: contentWidth - 48 },
    },
    body: [
      ['Nama Kampanye', evaluation.campaign.name || '-'],
      ['Organisasi / Instansi', evaluation.campaign.organization || '-'],
      ['Tujuan Kampanye', evaluation.campaign.objective || '-'],
      ['Sasaran / Target Audiens', evaluation.campaign.targetAudience || '-'],
      [
        'Periode Pelaksanaan',
        evaluation.campaign.periodLabel ||
          `${evaluation.campaign.startDate || '-'} s.d. ${evaluation.campaign.endDate || '-'}`,
      ],
      ['Indikator Keberhasilan', evaluation.campaign.successCriteria || '-'],
    ],
  });
  y = (doc.lastAutoTable?.finalY ?? y) + 8;

  // BAB II
  addChapterTitle('BAB II. PENGUMPULAN DATA (OUTPUT, OUTTAKES, & OUTCOMES)');
  const dataRows = evaluation.dataEntries.map((item, idx) => [
    String(idx + 1),
    formatCategoryLabel(item.category),
    item.indicatorName,
    item.targetValue !== null ? `${formatNumber(item.targetValue)} ${item.unit}` : '-',
    item.actualValue !== null ? `${formatNumber(item.actualValue)} ${item.unit}` : '-',
    item.sourceMethod || '-',
  ]);

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['No', 'Kategori', 'Indikator', 'Target', 'Realisasi', 'Sumber / Metode']],
    body: dataRows.length > 0 ? dataRows : [['-', '-', 'Belum ada data terkumpul', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [24, 24, 27], textColor: [250, 204, 21], fontStyle: 'bold', fontSize: 8.5 },
    styles: { fontSize: 8.5, cellPadding: 2.5, textColor: [24, 24, 27] },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 22 },
      2: { cellWidth: 46 },
      3: { cellWidth: 26, halign: 'right' },
      4: { cellWidth: 26, halign: 'right' },
      5: { cellWidth: contentWidth - 130 },
    },
  });
  y = (doc.lastAutoTable?.finalY ?? y) + 6;

  if (evaluation.documents.length > 0) {
    addFieldBlock(
      'Dokumen Pendukung Terlampir:',
      evaluation.documents
        .map((d, i) => `${i + 1}. [${formatCategoryLabel(d.category)}] ${d.fileName} (${Math.round(d.fileSize / 1024)} KB)`)
        .join('\n')
    );
  }

  // BAB III
  addChapterTitle('BAB III. HASIL VALIDASI DATA');
  addFieldBlock(
    'Status Validasi Otomatis:',
    `${validation.isValid ? 'DATA VALID & LENGKAP' : 'DATA BELUM LENGKAP'} (${validation.passedCount} dari ${validation.totalChecks} kriteria terpenuhi, skor kelengkapan wajib ${validation.scorePercentage}%)`
  );
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['Kriteria Pemeriksaan', 'Status', 'Catatan']],
    body: validation.checks.map((c) => [
      c.label,
      c.passed ? 'Valid' : c.severity === 'error' ? 'Belum Lengkap' : 'Opsional',
      c.passed ? 'Memenuhi standar kelengkapan dan format.' : c.missingDetails.join('; '),
    ]),
    theme: 'grid',
    headStyles: { fillColor: [24, 24, 27], textColor: [250, 204, 21], fontStyle: 'bold', fontSize: 8.5 },
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    columnStyles: {
      0: { cellWidth: 58 },
      1: { cellWidth: 26, halign: 'center', fontStyle: 'bold' },
      2: { cellWidth: contentWidth - 84 },
    },
  });
  y = (doc.lastAutoTable?.finalY ?? y) + 8;

  // BAB IV
  addChapterTitle('BAB IV. HASIL EVALUASI KPI');
  addFieldBlock(
    'Ringkasan Pencapaian KPI (Standar Minimal 100%):',
    `Total Indikator: ${kpiSummary.totalKpis} | Tercapai: ${kpiSummary.achievedCount} | Tidak Tercapai: ${kpiSummary.notAchievedCount} | Rata-rata Pencapaian: ${kpiSummary.averageAchievement.toFixed(1)}% | Keputusan: ${kpiSummary.overallAchieved ? 'TARGET KPI TERCAPAI' : 'TARGET KPI TIDAK TERCAPAI'}`
  );

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['Indikator KPI', 'Kategori', 'Target', 'Aktual', 'Selisih', 'Capaian', 'Status']],
    body:
      kpiSummary.rows.length > 0
        ? kpiSummary.rows.map((r) => [
            r.name,
            formatCategoryLabel(r.category),
            `${formatNumber(r.targetValue)} ${r.unit}`,
            `${formatNumber(r.actualValue)} ${r.unit}`,
            `${r.difference >= 0 ? '+' : ''}${formatNumber(r.difference)}`,
            `${r.achievementPercentage.toFixed(1)}%`,
            r.status === 'tercapai' ? 'Tercapai' : 'Tidak Tercapai',
          ])
        : [['Belum ada KPI', '-', '-', '-', '-', '-', '-']],
    theme: 'striped',
    headStyles: { fillColor: [24, 24, 27], textColor: [250, 204, 21], fontStyle: 'bold', fontSize: 8 },
    styles: { fontSize: 8, cellPadding: 2.5 },
    columnStyles: {
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right', fontStyle: 'bold' },
      6: { halign: 'center', fontStyle: 'bold' },
    },
  });
  y = (doc.lastAutoTable?.finalY ?? y) + 8;

  // BAB V
  if (kpiSummary.overallAchieved) {
    addChapterTitle('BAB V. ANALISIS HASIL KAMPANYE (FAKTOR KEBERHASILAN & TAKTIK TERBAIK)');
    addFieldBlock('1. Faktor Keberhasilan Kampanye', evaluation.successAnalysis.successFactors);
    addFieldBlock('2. Strategi Paling Efektif', evaluation.successAnalysis.effectiveStrategies);
    addFieldBlock('3. Taktik Komunikasi Terbaik', evaluation.successAnalysis.bestTactics);
    addFieldBlock('4. Analisis Keberhasilan Media Komunikasi', evaluation.successAnalysis.mediaAnalysis);
    addFieldBlock('5. Penjelasan Respons Audiens', evaluation.successAnalysis.audienceResponse);
    addFieldBlock('6. Pembelajaran Utama Kampanye', evaluation.successAnalysis.keyLearnings);
  } else {
    addChapterTitle('BAB V. ANALISIS HASIL KAMPANYE (AKAR MASALAH & KEKURANGAN)');
    addFieldBlock('1. Indikator KPI yang Tidak Tercapai', evaluation.failureAnalysis.unachievedKpiSummary);
    addFieldBlock('2. Penyebab Tidak Tercapainya KPI', evaluation.failureAnalysis.failureCauses);
    addFieldBlock('3. Hambatan Kampanye', evaluation.failureAnalysis.campaignObstacles);
    addFieldBlock('4. Kelemahan Strategi Komunikasi', evaluation.failureAnalysis.strategyWeaknesses);
    addFieldBlock('5. Kekurangan Pelaksanaan Kampanye', evaluation.failureAnalysis.executionShortcomings);
    addFieldBlock('6. Faktor Utama Penyebab Kegagalan', evaluation.failureAnalysis.rootFailureFactors);
  }

  // BAB VI
  addChapterTitle('BAB VI. REKOMENDASI STRATEGIS KE DEPAN');
  addFieldBlock('1. Rekomendasi Strategi Kampanye Berikutnya', evaluation.recommendations.nextCampaignStrategy);
  addFieldBlock('2. Perbaikan Taktik Komunikasi', evaluation.recommendations.tacticImprovements);
  addFieldBlock('3. Rekomendasi Media Komunikasi', evaluation.recommendations.mediaRecommendations);
  addFieldBlock('4. Strategi Peningkatan Efektivitas Kampanye', evaluation.recommendations.effectivenessStrategy);
  addFieldBlock('5. Target KPI untuk Kampanye Berikutnya', evaluation.recommendations.nextKpiTargets);
  addFieldBlock('6. Rencana Tindak Lanjut', evaluation.recommendations.followUpPlan);

  // BAB VII
  addChapterTitle('BAB VII. KESIMPULAN');
  const effLevel = evaluation.reportConclusion.effectivenessLevel || getEffectivenessLevel(kpiSummary);
  addFieldBlock('Tingkat Efektivitas Kampanye', effLevel);
  addFieldBlock(
    'Ringkasan Hasil Evaluasi',
    evaluation.reportConclusion.evaluationSummary ||
      `Evaluasi kampanye ${evaluation.campaign.name} mencatat rata-rata pencapaian KPI sebesar ${kpiSummary.averageAchievement.toFixed(1)}% dengan ${kpiSummary.achievedCount} dari ${kpiSummary.totalKpis} KPI mencapai target.`
  );
  addFieldBlock(
    'Kesimpulan Akhir',
    evaluation.reportConclusion.finalConclusion ||
      (kpiSummary.overallAchieved
        ? 'Kampanye berjalan efektif dan memenuhi seluruh target KPI yang ditetapkan.'
        : 'Kampanye belum memenuhi seluruh target KPI sehingga memerlukan implementasi rekomendasi strategis pada periode berikutnya.')
  );

  // Page numbers
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(113, 113, 122);
    doc.text(
      `PR Campaign Evaluation System · ${evaluation.campaign.name || 'Laporan Evaluasi'}`,
      margin,
      pageHeight - 10
    );
    doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - margin, pageHeight - 10, { align: 'right' });
  }

  const safeSlug = (evaluation.campaign.name || 'evaluasi-kampanye-pr')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  doc.save(`laporan-${safeSlug}.pdf`);
}
