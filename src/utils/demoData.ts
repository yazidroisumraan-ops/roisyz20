import { CampaignEvaluation } from '../types/evaluation';
import { runDataValidation } from './kpiCalculator';

export function createDemoEvaluations(): CampaignEvaluation[] {
  const now = new Date().toISOString();

  const demoSuccess: CampaignEvaluation = {
    id: 'demo_campaign_success',
    isDemo: true,
    status: 'completed',
    currentStage: 'completed',
    highestUnlockedStageIndex: 9,
    createdAt: '2026-09-10T08:00:00.000Z',
    updatedAt: now,
    completedAt: '2026-10-25T14:30:00.000Z',
    campaign: {
      name: 'Kampanye Kota Bersih & Nol Sampah Plastik 2026',
      organization: 'Dinas Lingkungan Hidup & Kehumasan Kota Nusantara',
      objective:
        'Meningkatkan kesadaran masyarakat dan partisipasi komunitas urban dalam pengurangan plastik sekali pakai melalui edukasi publik lintas kanal.',
      targetAudience:
        'Mahasiswa, komunitas lingkungan, pelaku UMKM kuliner, dan warga usia 18–45 tahun di wilayah perkotaan.',
      startDate: '2026-08-01',
      endDate: '2026-10-15',
      periodLabel: '1 Agustus 2026 – 15 Oktober 2026',
      successCriteria:
        'Seluruh target KPI Output, Outtakes, dan Outcomes tercapai minimal 100% dengan sentimen publik positif di atas 80%.',
    },
    kpis: [
      {
        id: 'kpi_demo_1',
        name: 'Publikasi Siaran Pers & Liputan Media',
        category: 'output',
        targetValue: 30,
        unit: 'Artikel',
        successIndicator: 'Minimal 30 publikasi di media lokal dan nasional terverifikasi.',
      },
      {
        id: 'kpi_demo_2',
        name: 'Tingkat Pemahaman Pesan Kampanye (Survei)',
        category: 'outtakes',
        targetValue: 80,
        unit: '%',
        successIndicator: 'Minimal 80% responden memahami pesan utama pengurangan plastik.',
      },
      {
        id: 'kpi_demo_3',
        name: 'Jangkauan Audiens Media Sosial',
        category: 'outtakes',
        targetValue: 150000,
        unit: 'Akun',
        successIndicator: 'Menjangkau minimal 150.000 akun unik selama periode kampanye.',
      },
      {
        id: 'kpi_demo_4',
        name: 'Sentimen Publik Positif terhadap Kebijakan',
        category: 'outcomes',
        targetValue: 75,
        unit: '%',
        successIndicator: 'Minimal 75% percakapan publik menunjukkan sentimen positif.',
      },
    ],
    dataEntries: [
      {
        id: 'de_demo_1',
        category: 'output',
        linkedKpiId: 'kpi_demo_1',
        indicatorName: 'Publikasi Siaran Pers & Liputan Media',
        targetValue: 30,
        actualValue: 36,
        unit: 'Artikel',
        sourceMethod: 'Media Clipping & PR Monitoring Dashboard',
        notes: '12 media nasional dan 24 media regional memuat rilis tanpa revisi negatif.',
        updatedAt: now,
      },
      {
        id: 'de_demo_2',
        category: 'output',
        linkedKpiId: undefined,
        indicatorName: 'Konten Video Edukasi & Infografis',
        targetValue: 24,
        actualValue: 28,
        unit: 'Konten',
        sourceMethod: 'Kalender Editorial Tim Kreatif',
        notes: 'Distribusi rutin 3x per minggu di Instagram, TikTok, dan YouTube Shorts.',
        updatedAt: now,
      },
      {
        id: 'de_demo_3',
        category: 'outtakes',
        linkedKpiId: 'kpi_demo_2',
        indicatorName: 'Tingkat Pemahaman Pesan Kampanye (Survei)',
        targetValue: 80,
        actualValue: 87,
        unit: '%',
        sourceMethod: 'Post-Campaign Survey (n = 520 responden)',
        notes: '87% responden mampu menyebutkan 3 langkah substitusi plastik sekali pakai.',
        updatedAt: now,
      },
      {
        id: 'de_demo_4',
        category: 'outtakes',
        linkedKpiId: 'kpi_demo_3',
        indicatorName: 'Jangkauan Audiens Media Sosial',
        targetValue: 150000,
        actualValue: 184500,
        unit: 'Akun',
        sourceMethod: 'Meta Insights & TikTok Analytics',
        notes: 'Kolaborasi dengan 6 kreator lokal memperluas jangkauan organik 23%.',
        updatedAt: now,
      },
      {
        id: 'de_demo_5',
        category: 'outcomes',
        linkedKpiId: 'kpi_demo_4',
        indicatorName: 'Sentimen Publik Positif terhadap Kebijakan',
        targetValue: 75,
        actualValue: 82,
        unit: '%',
        sourceMethod: 'Social Listening & Analisis Sentimen',
        notes: 'Komentar positif meningkat setelah program tukar tumbler di 5 kampus.',
        updatedAt: now,
      },
    ],
    documents: [
      {
        id: 'doc_demo_1',
        category: 'output',
        fileName: 'Rekap_Media_Monitoring_Q3_2026.pdf',
        fileSize: 245760,
        fileType: 'application/pdf',
        uploadedAt: '2026-10-18T10:15:00.000Z',
      },
      {
        id: 'doc_demo_2',
        category: 'outcomes',
        fileName: 'Hasil_Survei_Persepsi_Audiens_520_Sampel.xlsx',
        fileSize: 184320,
        fileType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        uploadedAt: '2026-10-19T11:20:00.000Z',
      },
    ],
    successAnalysis: {
      successFactors:
        'Keterlibatan aktif komunitas kampus dan penyelarasan narasi visual yang konkret dengan aktivitas harian warga menjadi pendorong utama tercapainya seluruh target KPI.',
      effectiveStrategies:
        'Strategi komunikasi dua arah berbasis kolaborasi komunitas (community co-creation) dan pendekatan pesan berbasis solusi praktis.',
      bestTactics:
        'Taktik aktivasi lapangan "Tukar Plastik dengan Tumbler" yang terintegrasi dengan video pendek testimonial warga dan media briefing lokal.',
      mediaAnalysis:
        'Kombinasi media massa lokal untuk kredibilitas kebijakan dan Instagram/TikTok Reels untuk amplifikasi audiens muda menghasilkan konversi pemahaman yang tinggi.',
      audienceResponse:
        'Audiens merespons sangat antusias, ditunjukkan oleh tingkat pemahaman pesan 87% dan tingginya partisipasi sukarela dalam tantangan bebas plastik.',
      keyLearnings:
        'Pesan kehumasan publik jauh lebih efektif ketika dilengkapi insentif aksi nyata yang mudah ditiru dibanding sekadar himbauan normatif.',
    },
    failureAnalysis: {
      unachievedKpiSummary: '',
      failureCauses: '',
      campaignObstacles: '',
      strategyWeaknesses: '',
      executionShortcomings: '',
      rootFailureFactors: '',
    },
    recommendations: {
      nextCampaignStrategy:
        'Memperluas program kemitraan ke pasar tradisional dan asosiasi ritel modern dengan pesan efisiensi biaya kemasan ramah lingkungan.',
      tacticImprovements:
        'Menambahkan toolkit digital untuk duta komunitas dan sesi tanya-jawab langsung mingguan bersama narasumber ahli.',
      mediaRecommendations:
        'Mempertahankan komposisi media digital berbasis video pendek (60%) dan memperkuat kanal WhatsApp Community serta media lokal (40%).',
      effectivenessStrategy:
        'Menerapkan pengukuran baseline pre-campaign dan mid-campaign checkpoint agar penyesuaian taktik dapat dilakukan lebih cepat.',
      nextKpiTargets:
        'Menaikkan target publikasi media menjadi 40 artikel, jangkauan digital 250.000 akun, dan tingkat adopsi perilaku berkelanjutan minimal 85%.',
      followUpPlan:
        'Menyusun rapat koordinasi lintas bidang pada minggu pertama November 2026 dan merilis laporan publikasi dampak kuartalan.',
    },
    reportConclusion: {
      evaluatorName: 'Tim Evaluasi Komunikasi Strategis',
      reportDate: '2026-10-25',
      effectivenessLevel: 'Sangat Efektif',
      evaluationSummary:
        'Seluruh 4 indikator KPI utama berhasil melampaui target 100% dengan rata-rata pencapaian 115,38%. Data Output, Outtakes, dan Outcomes tervalidasi lengkap.',
      finalConclusion:
        'Kampanye Kota Bersih & Nol Sampah Plastik 2026 dinyatakan sangat efektif dalam membangun pemahaman serta sentimen positif publik dan layak dijadikan model acuan kampanye berikutnya.',
    },
  };

  demoSuccess.lastValidation = runDataValidation(demoSuccess);

  const demoNeedsImprovement: CampaignEvaluation = {
    id: 'demo_campaign_failure',
    isDemo: true,
    status: 'draft',
    currentStage: 'kpi_evaluation',
    highestUnlockedStageIndex: 6,
    createdAt: '2026-11-02T09:00:00.000Z',
    updatedAt: now,
    campaign: {
      name: 'Sosialisasi Layanan Pengaduan Digital Terpadu',
      organization: 'Biro Humas & Layanan Informasi Publik',
      objective:
        'Mendorong masyarakat menggunakan portal pengaduan digital resmi sebagai saluran utama pelaporan layanan publik.',
      targetAudience: 'Masyarakat umum pengguna layanan publik usia 20–55 tahun.',
      startDate: '2026-10-01',
      endDate: '2026-11-15',
      periodLabel: '1 Oktober 2026 – 15 November 2026',
      successCriteria:
        'Seluruh target sosialisasi, pemahaman alur aplikasi, dan adopsi pengguna baru mencapai minimal 100%.',
    },
    kpis: [
      {
        id: 'kpi_fail_1',
        name: 'Materi Infografis Panduan Terpublikasi',
        category: 'output',
        targetValue: 20,
        unit: 'Materi',
        successIndicator: '20 materi panduan visual terbit di seluruh kanal resmi.',
      },
      {
        id: 'kpi_fail_2',
        name: 'Tingkat Pemahaman Alur Pengaduan',
        category: 'outtakes',
        targetValue: 75,
        unit: '%',
        successIndicator: 'Minimal 75% responden paham cara melaporkan aduan.',
      },
      {
        id: 'kpi_fail_3',
        name: 'Registrasi Pengguna Aktif Portal',
        category: 'outcomes',
        targetValue: 5000,
        unit: 'Pengguna',
        successIndicator: 'Minimal 5.000 warga mendaftar dan menggunakan portal.',
      },
    ],
    dataEntries: [
      {
        id: 'de_fail_1',
        category: 'output',
        linkedKpiId: 'kpi_fail_1',
        indicatorName: 'Materi Infografis Panduan Terpublikasi',
        targetValue: 20,
        actualValue: 22,
        unit: 'Materi',
        sourceMethod: 'Arsip Publikasi Media Sosial',
        notes: 'Target produksi materi tercapai lebih awal.',
        updatedAt: now,
      },
      {
        id: 'de_fail_2',
        category: 'outtakes',
        linkedKpiId: 'kpi_fail_2',
        indicatorName: 'Tingkat Pemahaman Alur Pengaduan',
        targetValue: 75,
        actualValue: 61,
        unit: '%',
        sourceMethod: 'Survei Cepat Pengguna (n = 300)',
        notes: 'Sebagian warga menganggap alur verifikasi akun terlalu panjang.',
        updatedAt: now,
      },
      {
        id: 'de_fail_3',
        category: 'outcomes',
        linkedKpiId: 'kpi_fail_3',
        indicatorName: 'Registrasi Pengguna Aktif Portal',
        targetValue: 5000,
        actualValue: 3420,
        unit: 'Pengguna',
        sourceMethod: 'Log Analitik Portal Pengaduan',
        notes: 'Terdapat drop-off tinggi di langkah unggah dokumen.',
        updatedAt: now,
      },
    ],
    documents: [
      {
        id: 'doc_fail_1',
        category: 'outcomes',
        fileName: 'Statistik_Adopsi_Portal_Nov2026.csv',
        fileSize: 42100,
        fileType: 'text/csv',
        uploadedAt: '2026-11-16T09:10:00.000Z',
      },
    ],
    successAnalysis: {
      successFactors: '',
      effectiveStrategies: '',
      bestTactics: '',
      mediaAnalysis: '',
      audienceResponse: '',
      keyLearnings: '',
    },
    failureAnalysis: {
      unachievedKpiSummary:
        'Tingkat Pemahaman Alur Pengaduan (61% vs 75%) dan Registrasi Pengguna Aktif Portal (3.420 vs 5.000 pengguna).',
      failureCauses:
        'Materi infografis terlalu padat teks teknis sehingga audiens kesulitan memahami langkah registrasi secara cepat.',
      campaignObstacles:
        'Kendala teknis waktu tunggu OTP pada jam sibuk menurunkan minat audiens yang baru mencoba portal.',
      strategyWeaknesses:
        'Kampanye terlalu fokus pada distribusi satu arah di media sosial instansi tanpa pendampingan langsung di loket layanan.',
      executionShortcomings:
        'Tidak dilakukan uji coba keterbacaan pesan (message pre-testing) sebelum publikasi massal.',
      rootFailureFactors:
        'Ketidakselarasan antara penyederhanaan narasi edukasi dan kesiapan pengalaman pengguna (UX) pada proses onboarding portal.',
    },
    recommendations: {
      nextCampaignStrategy: '',
      tacticImprovements: '',
      mediaRecommendations: '',
      effectivenessStrategy: '',
      nextKpiTargets: '',
      followUpPlan: '',
    },
    reportConclusion: {
      evaluatorName: '',
      reportDate: now.slice(0, 10),
      effectivenessLevel: '',
      evaluationSummary: '',
      finalConclusion: '',
    },
  };

  demoNeedsImprovement.lastValidation = runDataValidation(demoNeedsImprovement);

  return [demoSuccess, demoNeedsImprovement];
}
