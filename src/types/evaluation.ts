export type WorkflowStage =
  | 'dashboard'
  | 'campaign_kpi'
  | 'data_collection'
  | 'validation'
  | 'kpi_evaluation'
  | 'analysis_success'
  | 'analysis_failure'
  | 'recommendations'
  | 'report'
  | 'completed';

export type DataCategory = 'output' | 'outtakes' | 'outcomes';

export interface KpiTarget {
  id: string;
  name: string;
  category: DataCategory;
  targetValue: number;
  unit: string;
  successIndicator: string;
}

export interface CampaignInfo {
  name: string;
  organization: string;
  objective: string;
  targetAudience: string;
  startDate: string;
  endDate: string;
  periodLabel: string;
  successCriteria: string;
}

export interface DataEntry {
  id: string;
  category: DataCategory;
  linkedKpiId?: string;
  indicatorName: string;
  targetValue: number | null;
  actualValue: number | null;
  unit: string;
  sourceMethod: string;
  notes: string;
  updatedAt: string;
}

export interface SupportingDocument {
  id: string;
  category: DataCategory;
  fileName: string;
  fileSize: number;
  fileType: string;
  uploadedAt: string;
  dataUrl?: string;
}

export interface ValidationCheckItem {
  id: string;
  label: string;
  description: string;
  passed: boolean;
  severity: 'error' | 'warning';
  fixTargetStage: 'campaign_kpi' | 'data_collection';
  fixCategory?: DataCategory;
  missingDetails: string[];
}

export interface ValidationResult {
  isValid: boolean;
  scorePercentage: number;
  passedCount: number;
  totalChecks: number;
  checks: ValidationCheckItem[];
  checkedAt: string;
}

export interface KpiComparisonRow {
  kpiId: string;
  name: string;
  category: DataCategory;
  unit: string;
  targetValue: number;
  actualValue: number;
  difference: number;
  achievementPercentage: number;
  status: 'tercapai' | 'tidak_tercapai';
  successIndicator: string;
}

export interface KpiEvaluationSummary {
  rows: KpiComparisonRow[];
  totalKpis: number;
  achievedCount: number;
  notAchievedCount: number;
  averageAchievement: number;
  overallAchieved: boolean;
  thresholdStandard: number;
  branch: 'success' | 'failure';
}

export interface SuccessAnalysisData {
  successFactors: string;
  effectiveStrategies: string;
  bestTactics: string;
  mediaAnalysis: string;
  audienceResponse: string;
  keyLearnings: string;
}

export interface FailureAnalysisData {
  unachievedKpiSummary: string;
  failureCauses: string;
  campaignObstacles: string;
  strategyWeaknesses: string;
  executionShortcomings: string;
  rootFailureFactors: string;
}

export interface RecommendationsData {
  nextCampaignStrategy: string;
  tacticImprovements: string;
  mediaRecommendations: string;
  effectivenessStrategy: string;
  nextKpiTargets: string;
  followUpPlan: string;
}

export interface ReportConclusionData {
  evaluatorName: string;
  reportDate: string;
  effectivenessLevel: string;
  evaluationSummary: string;
  finalConclusion: string;
}

export interface CampaignEvaluation {
  id: string;
  isDemo?: boolean;
  status: 'draft' | 'completed';
  currentStage: WorkflowStage;
  highestUnlockedStageIndex: number;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  campaign: CampaignInfo;
  kpis: KpiTarget[];
  dataEntries: DataEntry[];
  documents: SupportingDocument[];
  lastValidation?: ValidationResult;
  successAnalysis: SuccessAnalysisData;
  failureAnalysis: FailureAnalysisData;
  recommendations: RecommendationsData;
  reportConclusion: ReportConclusionData;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
}
