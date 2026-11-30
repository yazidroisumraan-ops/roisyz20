import { CampaignEvaluation } from '../types/evaluation';

const STORAGE_KEY_EVALUATIONS = 'pr_eval_system_evaluations_v1';
const STORAGE_KEY_ACTIVE_ID = 'pr_eval_system_active_id_v1';

export function createEmptyEvaluation(): CampaignEvaluation {
  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  return {
    id: `eval_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    isDemo: false,
    status: 'draft',
    currentStage: 'campaign_kpi',
    highestUnlockedStageIndex: 1,
    createdAt: now,
    updatedAt: now,
    campaign: {
      name: '',
      organization: '',
      objective: '',
      targetAudience: '',
      startDate: '',
      endDate: '',
      periodLabel: '',
      successCriteria: '',
    },
    kpis: [],
    dataEntries: [],
    documents: [],
    successAnalysis: {
      successFactors: '',
      effectiveStrategies: '',
      bestTactics: '',
      mediaAnalysis: '',
      audienceResponse: '',
      keyLearnings: '',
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
      nextCampaignStrategy: '',
      tacticImprovements: '',
      mediaRecommendations: '',
      effectivenessStrategy: '',
      nextKpiTargets: '',
      followUpPlan: '',
    },
    reportConclusion: {
      evaluatorName: '',
      reportDate: today,
      effectivenessLevel: '',
      evaluationSummary: '',
      finalConclusion: '',
    },
  };
}

export function loadEvaluations(): CampaignEvaluation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EVALUATIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEvaluations(evaluations: CampaignEvaluation[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY_EVALUATIONS, JSON.stringify(evaluations));
    return true;
  } catch {
    return false;
  }
}

export function loadActiveEvaluationId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY_ACTIVE_ID);
  } catch {
    return null;
  }
}

export function saveActiveEvaluationId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(STORAGE_KEY_ACTIVE_ID, id);
    } else {
      localStorage.removeItem(STORAGE_KEY_ACTIVE_ID);
    }
  } catch {
    // ignore storage errors
  }
}
