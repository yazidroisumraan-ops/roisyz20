import { useCallback, useEffect, useMemo, useState } from 'react';
import { CampaignKpiStep } from './components/CampaignKpiStep';
import { CompletedView } from './components/CompletedView';
import { Dashboard } from './components/Dashboard';
import { DataCollection } from './components/DataCollection';
import { DataValidation } from './components/DataValidation';
import { FailureAnalysis } from './components/FailureAnalysis';
import { FinalReport } from './components/FinalReport';
import { KpiEvaluation } from './components/KpiEvaluation';
import { Layout } from './components/Layout';
import { StrategicRecommendations } from './components/StrategicRecommendations';
import { SuccessAnalysis } from './components/SuccessAnalysis';
import { ToastContainer } from './components/Toast';
import {
  CampaignEvaluation,
  DataCategory,
  ToastMessage,
  WorkflowStage,
} from './types/evaluation';
import { createDemoEvaluations } from './utils/demoData';
import {
  evaluateKpis,
  getEffectivenessLevel,
  runDataValidation,
  STAGE_ORDER,
} from './utils/kpiCalculator';
import {
  createEmptyEvaluation,
  loadActiveEvaluationId,
  loadEvaluations,
  saveActiveEvaluationId,
  saveEvaluations,
} from './utils/storage';

export default function App() {
  const [evaluations, setEvaluations] = useState<CampaignEvaluation[]>(() => {
    const stored = loadEvaluations();
    if (stored.length > 0) return stored;
    // Muat contoh demonstrasi awal yang dapat dihapus oleh pengguna kapan saja
    const demo = createDemoEvaluations();
    saveEvaluations(demo);
    return demo;
  });

  const [activeId, setActiveId] = useState<string | null>(() => loadActiveEvaluationId());
  const [currentStage, setCurrentStage] = useState<WorkflowStage>(() => {
    const savedActiveId = loadActiveEvaluationId();
    if (!savedActiveId) return 'dashboard';
    const found = evaluations.find((e) => e.id === savedActiveId);
    return found ? found.currentStage : 'dashboard';
  });
  const [dataCollectionCategory, setDataCollectionCategory] = useState<DataCategory>('output');
  const [openPullTools, setOpenPullTools] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (type: ToastMessage['type'], title: string, message: string) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist evaluations automatically on every state update
  useEffect(() => {
    saveEvaluations(evaluations);
  }, [evaluations]);

  useEffect(() => {
    saveActiveEvaluationId(activeId);
  }, [activeId]);

  const activeEvaluation = useMemo(
    () => evaluations.find((e) => e.id === activeId) || null,
    [evaluations, activeId]
  );

  const liveValidation = useMemo(
    () => (activeEvaluation ? runDataValidation(activeEvaluation) : null),
    [activeEvaluation]
  );

  const liveKpiSummary = useMemo(
    () => (activeEvaluation ? evaluateKpis(activeEvaluation) : null),
    [activeEvaluation]
  );

  const updateActiveEvaluation = useCallback(
    (partial: Partial<CampaignEvaluation>) => {
      if (!activeId) return;
      setEvaluations((prev) =>
        prev.map((ev) =>
          ev.id === activeId
            ? {
                ...ev,
                ...partial,
                updatedAt: new Date().toISOString(),
              }
            : ev
        )
      );
    },
    [activeId]
  );

  const navigateToStage = useCallback(
    (stage: WorkflowStage, options?: { category?: DataCategory; pullTools?: boolean }) => {
      if (options?.category) setDataCollectionCategory(options.category);
      setOpenPullTools(Boolean(options?.pullTools));
      setCurrentStage(stage);

      if (stage !== 'dashboard') {
        const targetIdx = STAGE_ORDER.indexOf(stage);
        if (!activeId) {
          if (evaluations.length > 0) {
            const firstId = evaluations[0].id;
            setActiveId(firstId);
            setEvaluations((prev) =>
              prev.map((ev) =>
                ev.id === firstId
                  ? {
                      ...ev,
                      currentStage: stage,
                      highestUnlockedStageIndex: Math.max(ev.highestUnlockedStageIndex, targetIdx),
                      updatedAt: new Date().toISOString(),
                    }
                  : ev
              )
            );
          } else {
            const fresh = createEmptyEvaluation();
            fresh.currentStage = stage;
            fresh.highestUnlockedStageIndex = Math.max(1, targetIdx);
            setEvaluations([fresh]);
            setActiveId(fresh.id);
          }
        } else {
          setEvaluations((prev) =>
            prev.map((ev) =>
              ev.id === activeId
                ? {
                    ...ev,
                    currentStage: stage,
                    highestUnlockedStageIndex: Math.max(ev.highestUnlockedStageIndex, targetIdx),
                    updatedAt: new Date().toISOString(),
                  }
                : ev
            )
          );
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeId, evaluations]
  );

  const handleStartNewEvaluation = () => {
    const fresh = createEmptyEvaluation();
    setEvaluations((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setDataCollectionCategory('output');
    setOpenPullTools(false);
    setCurrentStage('campaign_kpi');
    notify('info', 'Evaluasi Baru Dimulai', 'Silakan lengkapi dokumen tujuan dan target KPI kampanye.');
  };

  const handleSelectEvaluation = (id: string, targetStage?: WorkflowStage) => {
    const found = evaluations.find((e) => e.id === id);
    if (!found) return;
    setActiveId(found.id);
    setOpenPullTools(false);
    setCurrentStage(targetStage || (found.currentStage === 'dashboard' ? 'campaign_kpi' : found.currentStage));
  };

  const handleDeleteEvaluation = (id: string) => {
    setEvaluations((prev) => prev.filter((e) => e.id !== id));
    if (activeId === id) {
      setActiveId(null);
      setCurrentStage('dashboard');
    }
    notify('warning', 'Evaluasi Dihapus', 'Data kampanye berhasil dihapus dari penyimpanan.');
  };

  const handleLoadDemoData = () => {
    const demos = createDemoEvaluations();
    setEvaluations((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const newOnes = demos.filter((d) => !existingIds.has(d.id));
      return [...newOnes, ...prev];
    });
    notify('success', 'Contoh Data Demo Dimuat', 'Data demonstrasi siap digunakan atau dihapus kapan saja.');
  };

  // Stage 2 handlers
  const handleStage2SaveStay = () => {
    notify('success', 'Data Kampanye & KPI Disimpan', 'Seluruh perubahan telah tersimpan otomatis.');
  };

  const handleStage2SaveContinue = () => {
    if (!activeEvaluation) return;
    const { campaign, kpis } = activeEvaluation;
    if (
      !campaign.name.trim() ||
      !campaign.organization.trim() ||
      !campaign.objective.trim() ||
      !campaign.targetAudience.trim() ||
      !campaign.startDate ||
      !campaign.endDate ||
      !campaign.successCriteria.trim()
    ) {
      notify(
        'error',
        'Formulir Kampanye Belum Lengkap',
        'Lengkapi seluruh kolom bertanda (*) sebelum melanjutkan.'
      );
      return;
    }
    if (new Date(campaign.endDate) < new Date(campaign.startDate)) {
      notify(
        'error',
        'Periode Tanggal Tidak Valid',
        'Tanggal selesai tidak boleh lebih awal dari tanggal mulai.'
      );
      return;
    }
    if (kpis.length === 0) {
      notify(
        'error',
        'Target KPI Kosong',
        'Tambahkan minimal 1 indikator Target KPI terlebih dahulu.'
      );
      return;
    }
    notify('success', 'Tahap 02 Tersimpan', 'Lanjut ke pengumpulan data Output, Outtakes, dan Outcomes.');
    navigateToStage('data_collection');
  };

  // Stage 3 handlers
  const handleStage3SaveStay = () => {
    notify('success', 'Data Pengumpulan Disimpan', 'Data Output, Outtakes, dan Outcomes berhasil disimpan.');
  };

  const handleStage3SaveContinue = () => {
    if (!activeEvaluation) return;
    const validation = runDataValidation(activeEvaluation);
    updateActiveEvaluation({ lastValidation: validation });
    if (validation.isValid) {
      notify('success', 'Validasi Otomatis: Data Valid', 'Seluruh data lengkap dan siap dibandingkan dengan KPI.');
    } else {
      notify(
        'warning',
        'Validasi Otomatis: Data Belum Lengkap',
        'Beberapa data wajib belum terisi atau belum dapat dibandingkan. Periksa detail validasi.'
      );
    }
    navigateToStage('validation');
  };

  // Stage 4 handlers
  const handleRevalidate = () => {
    if (!activeEvaluation) return;
    const validation = runDataValidation(activeEvaluation);
    updateActiveEvaluation({ lastValidation: validation });
    if (validation.isValid) {
      notify('success', 'Data Valid', 'Semua kriteria kelengkapan dan format data telah terpenuhi.');
    } else {
      notify('error', 'Data Belum Lengkap', 'Masih terdapat kolom atau indikator KPI yang belum lengkap.');
    }
  };

  // Stage 5 & 6 decision handler
  const handleProceedToBranch = (branch: 'success' | 'failure') => {
    if (!activeEvaluation || !liveKpiSummary) return;
    if (branch === 'success') {
      navigateToStage('analysis_success');
    } else {
      // Pre-populate unachieved KPI summary if empty
      if (!activeEvaluation.failureAnalysis.unachievedKpiSummary.trim()) {
        const failedText = liveKpiSummary.rows
          .filter((r) => r.status === 'tidak_tercapai')
          .map(
            (k) =>
              `${k.name} (Aktual: ${k.actualValue} ${k.unit} vs Target: ${k.targetValue} ${k.unit} — ${k.achievementPercentage.toFixed(1)}%)`
          )
          .join('; ');
        updateActiveEvaluation({
          failureAnalysis: {
            ...activeEvaluation.failureAnalysis,
            unachievedKpiSummary: failedText,
          },
        });
      }
      navigateToStage('analysis_failure');
    }
  };

  // Stage 7A / 7B handlers
  const handleSuccessAnalysisContinue = () => {
    if (!activeEvaluation) return;
    const s = activeEvaluation.successAnalysis;
    if (
      !s.successFactors.trim() ||
      !s.effectiveStrategies.trim() ||
      !s.bestTactics.trim() ||
      !s.mediaAnalysis.trim() ||
      !s.audienceResponse.trim() ||
      !s.keyLearnings.trim()
    ) {
      notify('error', 'Analisis Belum Lengkap', 'Lengkapi semua kolom analisis faktor keberhasilan.');
      return;
    }
    notify('success', 'Analisis Keberhasilan Disimpan', 'Menuju penyusunan rekomendasi strategis.');
    navigateToStage('recommendations');
  };

  const handleFailureAnalysisContinue = () => {
    if (!activeEvaluation) return;
    const f = activeEvaluation.failureAnalysis;
    if (
      !f.unachievedKpiSummary.trim() ||
      !f.failureCauses.trim() ||
      !f.campaignObstacles.trim() ||
      !f.strategyWeaknesses.trim() ||
      !f.executionShortcomings.trim() ||
      !f.rootFailureFactors.trim()
    ) {
      notify('error', 'Identifikasi Masalah Belum Lengkap', 'Lengkapi seluruh kolom analisis akar masalah.');
      return;
    }
    notify('success', 'Akar Masalah Disimpan', 'Menuju penyusunan rekomendasi strategis.');
    navigateToStage('recommendations');
  };

  // Stage 8 handlers
  const handleRecommendationsContinue = () => {
    if (!activeEvaluation || !liveKpiSummary) return;
    const r = activeEvaluation.recommendations;
    if (
      !r.nextCampaignStrategy.trim() ||
      !r.tacticImprovements.trim() ||
      !r.mediaRecommendations.trim() ||
      !r.effectivenessStrategy.trim() ||
      !r.nextKpiTargets.trim() ||
      !r.followUpPlan.trim()
    ) {
      notify('error', 'Rekomendasi Belum Lengkap', 'Lengkapi seluruh poin rekomendasi strategis ke depan.');
      return;
    }

    // Ensure conclusion defaults exist when entering report
    if (!activeEvaluation.reportConclusion.effectivenessLevel) {
      updateActiveEvaluation({
        reportConclusion: {
          ...activeEvaluation.reportConclusion,
          effectivenessLevel: getEffectivenessLevel(liveKpiSummary),
        },
      });
    }
    notify('success', 'Rekomendasi Tersimpan', 'Laporan akhir evaluasi siap disusun dan diunduh.');
    navigateToStage('report');
  };

  // Stage 9 Complete handler
  const handleCompleteEvaluation = () => {
    if (!activeEvaluation || !liveKpiSummary) return;
    const effLevel =
      activeEvaluation.reportConclusion.effectivenessLevel || getEffectivenessLevel(liveKpiSummary);
    const defaultSummary = `Berdasarkan hasil pengumpulan data Output, Outtakes, dan Outcomes serta pengujian validasi otomatis, kampanye "${activeEvaluation.campaign.name}" mencatat rata-rata pencapaian KPI sebesar ${liveKpiSummary.averageAchievement.toFixed(1)}% dengan ${liveKpiSummary.achievedCount} dari ${liveKpiSummary.totalKpis} indikator KPI mencapai standar target 100%.`;
    const defaultConclusion = liveKpiSummary.overallAchieved
      ? `Kampanye kehumasan "${activeEvaluation.campaign.name}" dinilai ${effLevel.toLowerCase()} karena seluruh indikator target KPI tercapai dan melampaui standar minimal 100%.`
      : `Kampanye kehumasan "${activeEvaluation.campaign.name}" belum memenuhi seluruh target KPI (${liveKpiSummary.notAchievedCount} indikator di bawah 100%) sehingga memerlukan perbaikan strategis sesuai BAB VI.`;

    updateActiveEvaluation({
      status: 'completed',
      completedAt: new Date().toISOString(),
      reportConclusion: {
        ...activeEvaluation.reportConclusion,
        effectivenessLevel: effLevel,
        evaluationSummary:
          activeEvaluation.reportConclusion.evaluationSummary || defaultSummary,
        finalConclusion:
          activeEvaluation.reportConclusion.finalConclusion || defaultConclusion,
      },
    });
    notify('success', 'Evaluasi Selesai', 'Laporan evaluasi telah disimpan ke arsip riwayat.');
    navigateToStage('completed');
  };

  return (
    <>
      <Layout
        currentStage={currentStage}
        activeEvaluation={activeEvaluation}
        validation={liveValidation}
        kpiSummary={liveKpiSummary}
        onNavigate={(stage) => navigateToStage(stage)}
        onStartNew={handleStartNewEvaluation}
      >
        {currentStage === 'dashboard' || !activeEvaluation ? (
          <Dashboard
            evaluations={evaluations}
            activeEvaluationId={activeId}
            onStartNew={handleStartNewEvaluation}
            onSelectEvaluation={handleSelectEvaluation}
            onDeleteEvaluation={handleDeleteEvaluation}
            onLoadDemoData={handleLoadDemoData}
          />
        ) : currentStage === 'campaign_kpi' ? (
          <CampaignKpiStep
            evaluation={activeEvaluation}
            onUpdate={updateActiveEvaluation}
            onSaveAndStay={handleStage2SaveStay}
            onSaveAndContinue={handleStage2SaveContinue}
            onBackToDashboard={() => navigateToStage('dashboard')}
            onNotify={notify}
          />
        ) : currentStage === 'data_collection' ? (
          <DataCollection
            key={`${activeEvaluation.id}_${dataCollectionCategory}_${openPullTools ? 'tools' : 'std'}`}
            evaluation={activeEvaluation}
            initialCategory={dataCollectionCategory}
            openPullToolsInitially={openPullTools}
            onUpdate={updateActiveEvaluation}
            onSaveAndStay={handleStage3SaveStay}
            onSaveAndContinue={handleStage3SaveContinue}
            onBackStep={() => navigateToStage('campaign_kpi')}
            onNotify={notify}
          />
        ) : currentStage === 'validation' && liveValidation ? (
          <DataValidation
            validation={liveValidation}
            onRevalidate={handleRevalidate}
            onUseAdditionalTools={(cat) =>
              navigateToStage('data_collection', { category: cat || 'output', pullTools: true })
            }
            onGoToFix={(stage, cat) =>
              navigateToStage(stage, { category: cat, pullTools: false })
            }
            onProceedToKpiEvaluation={() => navigateToStage('kpi_evaluation')}
          />
        ) : currentStage === 'kpi_evaluation' && liveKpiSummary ? (
          <KpiEvaluation
            summary={liveKpiSummary}
            onBackToValidation={() => navigateToStage('validation')}
            onProceedToBranch={handleProceedToBranch}
          />
        ) : currentStage === 'analysis_success' && liveKpiSummary ? (
          <SuccessAnalysis
            data={activeEvaluation.successAnalysis}
            averageAchievement={liveKpiSummary.averageAchievement}
            onChange={(successAnalysis) => updateActiveEvaluation({ successAnalysis })}
            onSaveAndStay={() =>
              notify('success', 'Analisis Tersimpan', 'Data faktor keberhasilan berhasil disimpan.')
            }
            onSaveAndContinue={handleSuccessAnalysisContinue}
            onBackStep={() => navigateToStage('kpi_evaluation')}
          />
        ) : currentStage === 'analysis_failure' && liveKpiSummary ? (
          <FailureAnalysis
            data={activeEvaluation.failureAnalysis}
            failedKpis={liveKpiSummary.rows.filter((r) => r.status === 'tidak_tercapai')}
            onChange={(failureAnalysis) => updateActiveEvaluation({ failureAnalysis })}
            onSaveAndStay={() =>
              notify('success', 'Analisis Tersimpan', 'Data identifikasi akar masalah berhasil disimpan.')
            }
            onSaveAndContinue={handleFailureAnalysisContinue}
            onBackStep={() => navigateToStage('kpi_evaluation')}
          />
        ) : currentStage === 'recommendations' && liveKpiSummary ? (
          <StrategicRecommendations
            data={activeEvaluation.recommendations}
            branchSource={liveKpiSummary.branch}
            onChange={(recommendations) => updateActiveEvaluation({ recommendations })}
            onSaveAndStay={() =>
              notify('success', 'Rekomendasi Tersimpan', 'Rencana rekomendasi strategis berhasil disimpan.')
            }
            onSaveAndContinue={handleRecommendationsContinue}
            onBackToAnalysis={() =>
              navigateToStage(
                liveKpiSummary.overallAchieved ? 'analysis_success' : 'analysis_failure'
              )
            }
          />
        ) : currentStage === 'report' && liveValidation && liveKpiSummary ? (
          <FinalReport
            evaluation={activeEvaluation}
            validation={liveValidation}
            kpiSummary={liveKpiSummary}
            onUpdateConclusion={(reportConclusion) => updateActiveEvaluation({ reportConclusion })}
            onSaveDraftReport={() =>
              notify('success', 'Laporan Disimpan', 'Perubahan teks kesimpulan laporan tersimpan.')
            }
            onCompleteEvaluation={handleCompleteEvaluation}
            onBackToRecommendations={() => navigateToStage('recommendations')}
            onNotify={notify}
          />
        ) : currentStage === 'completed' && liveValidation && liveKpiSummary ? (
          <CompletedView
            evaluation={activeEvaluation}
            validation={liveValidation}
            kpiSummary={liveKpiSummary}
            allEvaluations={evaluations}
            onBackToDashboard={() => navigateToStage('dashboard')}
            onStartNew={handleStartNewEvaluation}
            onViewReport={(id) => handleSelectEvaluation(id, 'report')}
            onNotify={notify}
          />
        ) : null}
      </Layout>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
