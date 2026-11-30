import React, { useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileSpreadsheet,
  FileText,
  GitBranch,
  Home,
  Lightbulb,
  Menu,
  Plus,
  ShieldAlert,
  TrendingUp,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { CampaignEvaluation, KpiEvaluationSummary, ValidationResult, WorkflowStage } from '../types/evaluation';
import { STAGE_ORDER } from '../utils/kpiCalculator';

interface LayoutProps {
  currentStage: WorkflowStage;
  activeEvaluation: CampaignEvaluation | null;
  validation: ValidationResult | null;
  kpiSummary: KpiEvaluationSummary | null;
  onNavigate: (stage: WorkflowStage) => void;
  onStartNew: () => void;
  children: React.ReactNode;
}

interface NavItemConfig {
  id: WorkflowStage;
  stepCode: string;
  label: string;
  icon: React.ReactNode;
}

export function Layout({
  currentStage,
  activeEvaluation,
  validation,
  kpiSummary,
  onNavigate,
  onStartNew,
  children,
}: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: NavItemConfig[] = [
    { id: 'dashboard', stepCode: '01', label: 'Mulai & Dashboard', icon: <Home className="w-4 h-4 shrink-0" /> },
    { id: 'campaign_kpi', stepCode: '02', label: 'Tujuan & Target KPI', icon: <FileSpreadsheet className="w-4 h-4 shrink-0" /> },
    { id: 'data_collection', stepCode: '03', label: 'Pengumpulan Data', icon: <Database className="w-4 h-4 shrink-0" /> },
    { id: 'validation', stepCode: '04', label: 'Validasi Data', icon: <ClipboardCheck className="w-4 h-4 shrink-0" /> },
    { id: 'kpi_evaluation', stepCode: '05', label: 'Evaluasi & Keputusan KPI', icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
    { id: 'analysis_success', stepCode: '7A', label: 'Analisis Keberhasilan', icon: <TrendingUp className="w-4 h-4 shrink-0" /> },
    { id: 'analysis_failure', stepCode: '7B', label: 'Identifikasi Masalah', icon: <ShieldAlert className="w-4 h-4 shrink-0" /> },
    { id: 'recommendations', stepCode: '08', label: 'Rekomendasi Strategis', icon: <Lightbulb className="w-4 h-4 shrink-0" /> },
    { id: 'report', stepCode: '09', label: 'Laporan Akhir', icon: <FileText className="w-4 h-4 shrink-0" /> },
    { id: 'completed', stepCode: '10', label: 'Selesai', icon: <CheckCircle2 className="w-4 h-4 shrink-0" /> },
  ];

  const getStageState = (stageId: WorkflowStage): { allowed: boolean; dimmed: boolean; hint?: string } => {
    if (stageId === 'dashboard') return { allowed: true, dimmed: false };
    if (!activeEvaluation) {
      return {
        allowed: false,
        dimmed: true,
        hint: 'Mulai atau pilih evaluasi terlebih dahulu',
      };
    }

    const unlockedIdx = activeEvaluation.highestUnlockedStageIndex;
    const targetIdx = STAGE_ORDER.indexOf(stageId);

    if (
      (stageId === 'kpi_evaluation' ||
        stageId === 'analysis_success' ||
        stageId === 'analysis_failure' ||
        stageId === 'recommendations' ||
        stageId === 'report' ||
        stageId === 'completed') &&
      validation &&
      !validation.isValid
    ) {
      return {
        allowed: false,
        dimmed: true,
        hint: 'Selesaikan validasi data agar valid terlebih dahulu',
      };
    }

    if (stageId === 'analysis_success' && kpiSummary && !kpiSummary.overallAchieved) {
      return {
        allowed: false,
        dimmed: true,
        hint: 'Jalur 7A tidak aktif (Target KPI belum tercapai, gunakan jalur 7B)',
      };
    }
    if (stageId === 'analysis_failure' && kpiSummary && kpiSummary.overallAchieved) {
      return {
        allowed: false,
        dimmed: true,
        hint: 'Jalur 7B tidak aktif (Target KPI sudah tercapai, gunakan jalur 7A)',
      };
    }

    if (targetIdx <= unlockedIdx) return { allowed: true, dimmed: false };
    return {
      allowed: false,
      dimmed: true,
      hint: 'Selesaikan bagian sebelumnya terlebih dahulu',
    };
  };

  const computeLinearProgress = (): { stepNum: number; totalSteps: number; pct: number } => {
    if (!activeEvaluation || currentStage === 'dashboard') {
      return { stepNum: activeEvaluation ? 1 : 0, totalSteps: 9, pct: activeEvaluation ? 11 : 0 };
    }
    const mapStep: Record<WorkflowStage, number> = {
      dashboard: 1,
      campaign_kpi: 2,
      data_collection: 3,
      validation: 4,
      kpi_evaluation: 5,
      analysis_success: 6,
      analysis_failure: 6,
      recommendations: 7,
      report: 8,
      completed: 9,
    };
    const stepNum = mapStep[currentStage] || 1;
    return { stepNum, totalSteps: 9, pct: Math.round((stepNum / 9) * 100) };
  };

  const progress = computeLinearProgress();
  const currentNav = navItems.find((n) => n.id === currentStage) || navItems[0];

  const handleNavClick = (item: NavItemConfig) => {
    const stageState = getStageState(item.id);
    if (!stageState.allowed) return;
    onNavigate(item.id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#F7F7F5] text-zinc-950">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden no-print"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar (Modern Obsidian & Yellow) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-zinc-950 text-zinc-100 border-r border-zinc-800/80 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 no-print ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Accent Line */}
        <div className="h-1 w-full bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-500 shrink-0" />

        {/* Brand Area */}
        <div className="px-5 py-5 border-b border-zinc-800/70 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onNavigate('dashboard');
              setMobileMenuOpen(false);
            }}
            className="text-left group focus:outline-none cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-yellow-400 text-zinc-950 flex items-center justify-center font-extrabold text-sm tracking-tight shadow-[0_0_20px_rgba(250,204,21,0.25)] shrink-0">
                PR
              </div>
              <div className="min-w-0">
                <span className="block text-sm font-bold text-white tracking-tight leading-tight group-hover:text-yellow-400 transition-colors">
                  PR Campaign Evaluation
                </span>
                <span className="block text-[11px] text-zinc-400 mt-0.5">
                  Sistem Evaluasi Kehumasan
                </span>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 text-zinc-400 hover:text-white rounded-lg"
            aria-label="Tutup menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Evaluation Context Card */}
        <div className="mx-3 mt-4 p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800/80">
          <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1.5">
            <span className="font-medium">Evaluasi Aktif</span>
            {activeEvaluation && (
              <span className="font-mono tabular-nums text-yellow-400 font-bold">
                {progress.pct}%
              </span>
            )}
          </div>
          {activeEvaluation ? (
            <>
              <p className="text-xs font-semibold text-white truncate">
                {activeEvaluation.campaign.name || 'Kampanye Baru (Belum Dinamai)'}
              </p>
              <div className="mt-2.5 h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-yellow-400 to-amber-300 rounded-full transition-all duration-300"
                  style={{ width: `${progress.pct}%` }}
                />
              </div>
            </>
          ) : (
            <p className="text-xs text-zinc-500">Belum ada kampanye yang dipilih</p>
          )}
        </div>

        {/* Navigation Flowchart Steps */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Tahapan Evaluasi">
          <p className="px-3 pb-1.5 text-[11px] font-semibold text-zinc-400 tracking-wide">
            Alur Flowchart Evaluasi
          </p>
          {navItems.map((item) => {
            const stageState = getStageState(item.id);
            const isActive = currentStage === item.id;
            const isBranch = item.id === 'analysis_success' || item.id === 'analysis_failure';

            return (
              <button
                key={item.id}
                type="button"
                disabled={!stageState.allowed}
                onClick={() => handleNavClick(item)}
                title={stageState.hint || item.label}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-medium transition-all duration-150 whitespace-nowrap ${
                  isActive
                    ? 'bg-yellow-400 text-zinc-950 font-bold shadow-[0_2px_14px_rgba(250,204,21,0.22)]'
                    : stageState.allowed
                    ? 'text-zinc-200 hover:bg-zinc-900 hover:text-yellow-300 cursor-pointer'
                    : 'text-zinc-500 opacity-35 cursor-not-allowed'
                }`}
              >
                <span
                  className={`font-mono tabular-nums text-[11px] w-6 shrink-0 font-bold ${
                    isActive
                      ? 'text-zinc-950'
                      : stageState.allowed
                      ? 'text-yellow-400'
                      : 'text-zinc-500'
                  }`}
                >
                  {item.stepCode}
                </span>
                {item.icon}
                <span className="truncate flex-1">{item.label}</span>
                {isBranch && stageState.allowed && !isActive && (
                  <GitBranch className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Action */}
        <div className="p-3.5 border-t border-zinc-800/80">
          <button
            type="button"
            onClick={() => {
              onStartNew();
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 active:scale-[0.99] text-zinc-950 font-bold text-xs transition-all cursor-pointer whitespace-nowrap shadow-[0_2px_12px_rgba(250,204,21,0.18)]"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Evaluasi Baru</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Frosted Top Header Bar */}
        <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-zinc-200/90 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-zinc-700 hover:bg-zinc-100"
              aria-label="Buka navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="font-bold text-zinc-950 hover:text-amber-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                PR Evaluation
              </button>
              <span className="text-zinc-300">/</span>
              <span className="font-medium text-zinc-600 truncate">
                Tahap {currentNav.stepCode} · {currentNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {activeEvaluation && currentStage !== 'dashboard' && (
              <div className="hidden md:flex items-center gap-2 text-xs text-zinc-500 font-medium">
                <span>Tahap {progress.stepNum} dari {progress.totalSteps}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums font-bold text-zinc-950">{progress.pct}%</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2 rounded-xl bg-zinc-950 text-yellow-400 hover:bg-zinc-800 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Dashboard
            </button>
          </div>
        </header>

        {/* Visual Step Progress Strip */}
        {activeEvaluation && currentStage !== 'dashboard' && (
          <div className="bg-white border-b border-zinc-200/80 px-4 sm:px-6 lg:px-8 py-2.5 no-print">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center justify-between gap-1.5 overflow-x-auto pb-0.5">
                {[
                  { id: 'campaign_kpi' as WorkflowStage, label: 'Tujuan & KPI', code: '02' },
                  { id: 'data_collection' as WorkflowStage, label: 'Data 3 Kategori', code: '03' },
                  { id: 'validation' as WorkflowStage, label: 'Validasi Data', code: '04' },
                  { id: 'kpi_evaluation' as WorkflowStage, label: 'Evaluasi KPI', code: '05' },
                  {
                    id: (kpiSummary?.overallAchieved ? 'analysis_success' : 'analysis_failure') as WorkflowStage,
                    label: kpiSummary?.overallAchieved ? 'Analisis Sukses (7A)' : 'Akar Masalah (7B)',
                    code: kpiSummary?.overallAchieved ? '7A' : '7B',
                  },
                  { id: 'recommendations' as WorkflowStage, label: 'Rekomendasi', code: '08' },
                  { id: 'report' as WorkflowStage, label: 'Laporan', code: '09' },
                  { id: 'completed' as WorkflowStage, label: 'Selesai', code: '10' },
                ].map((step, index, arr) => {
                  const active = currentStage === step.id;
                  const stageState = getStageState(step.id);
                  return (
                    <React.Fragment key={step.id}>
                      <button
                        type="button"
                        disabled={!stageState.allowed}
                        onClick={() => stageState.allowed && onNavigate(step.id)}
                        title={stageState.hint || step.label}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-zinc-950 text-yellow-400 font-bold shadow-xs'
                            : stageState.allowed
                            ? 'text-zinc-700 hover:bg-zinc-100 cursor-pointer'
                            : 'text-zinc-400 opacity-35 cursor-not-allowed'
                        }`}
                      >
                        <span
                          className={`font-mono tabular-nums text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
                            active
                              ? 'bg-yellow-400 text-zinc-950'
                              : stageState.allowed
                              ? 'bg-zinc-200/80 text-zinc-800'
                              : 'bg-zinc-100 text-zinc-400'
                          }`}
                        >
                          {step.code}
                        </span>
                        <span>{step.label}</span>
                      </button>
                      {index < arr.length - 1 && (
                        <div className="h-px w-3 bg-zinc-200 shrink-0 hidden sm:block" />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Main Content Viewport with Subtle Transition */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <motion.div
            key={currentStage}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-6xl mx-auto"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
