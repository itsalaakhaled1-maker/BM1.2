export interface OrgProfile {
  name: string;
  description: string;
  vision: string;
  mission: string;
  yearEstablished: string;
  employees: string;
  location: string;
  website: string;
  keyServices: string[];
  organizationalStructure: string;
  strategicGoals: string[];
  currentChallenges?: string[];
  bestPractices?: string[];
  awards?: string[];
}

export interface InitiativeData {
  title: string;
  description: string;
  currentState: string;
  gap: string;
  expectedImpact: string;
  notes: string;
  orgName: string;
  sector: string;
  userType: string;
  localOrg: OrgProfile;
  comparisonReason: string;
  comparisonAxes: string[];
}

export interface Practice {
  id: string;
  title: string;
  org: string;
  country: string;
  year: string;
  description: string;
  tags: string[];
  source: string;
  selected: boolean;
  orgProfile?: OrgProfile;
}

export interface Kpi {
  id: string;
  title: string;
  description: string;
  formula: string;
  unit: string;
  target: string;
  localValue: string;
  refValue: string;
  localActivities: string;
  refActivities: string;
  selected: boolean;
  currentStatus: string;
  targetStatus: string;
  gapReason: string;
  impact: string;
  solutionType: 'تقنية' | 'تشغيلية' | 'مالية' | 'بشرية' | 'حوكمة';
  developmentSolution: string;
}

export interface ComparisonEntry {
  org: string;
  quote: string;
  source: string;
  maturityLevel: number;
}

export interface ComparisonSection {
  section: string;
  description: string;
  entries: ComparisonEntry[];
}

export interface KpiDetail {
  name: string;
  definition: string;
  formula: string;
  target: string;
  explanation: string;
  localActivities: string;
  refActivities: string;
  localResult: string;
  refResult: string;
  gap: string;
  currentStatus: string;
  targetStatus: string;
  gapReason: string;
  impact: string;
  solutionType: string;
  developmentSolution: string;
}

export interface Strength {
  title: string;
  description: string;
  howToAdopt: string;
  expectedBenefit: string;
}

export interface Recommendation {
  title: string;
  description: string;
  timeline: string;
  priority: string;
  responsible: string;
  resources: string;
}

export interface ActionItem {
  phase: string;
  actions: string[];
  duration: string;
  deliverables: string;
}

export interface GapAnalysis {
  id: string;
  title: string;
  description: string;
  cause: string;
  impact: string;
  severity: 'حرجة' | 'عالية' | 'متوسطة' | 'منخفضة';
  affectedArea: string;
}

export interface DevelopmentIdea {
  id: string;
  title: string;
  description: string;
  implementationSteps: string[];
  expectedOutcome: string;
  requiredResources: string;
  timeline: string;
}

export interface ImpactAssessment {
  area: string;
  currentState: string;
  targetState: string;
  expectedImprovement: string;
  measurableBenefit: string;
}

export interface ComparisonAxis {
  axis: string;
  description: string;
  localStatus: string;
  refStatus: string;
  gapDetails: string;
  improvementSuggestions: string[];
}

export interface ProjectOverview {
  name: string;
  description: string;
  strategicGoals: string[];
  keyFeatures: string[];
  scope: string;
}

export interface AdministrativeData {
  refNum: string;
  department: string;
  org: string;
  date: string;
  quarter: string;
  status: string;
  duration: string;
  budget: string;
  comparisonOrg: string;
}

export interface ComparisonIndicator {
  type: string;
  domain: string;
  description: string;
  mechanism: string;
  objectives: string;
}

export interface ReferenceOrgData {
  name: string;
  country: string;
  year: string;
  employees: string;
  scope: string;
  buses: string;
  routes: string;
  stations: string;
  selectionReasons: string[];
}

export interface RegulatoryVariable {
  variable: string;
  definition: string;
  justification: string;
  source: string;
}

export interface BestPractice {
  id: string;
  title: string;
  description: string;
  mechanism: string;
  impact: string;
  sourceUrl: string;
  sourceName: string;
}

export interface ComparisonAspect {
  aspect: string;
  localValue: string;
  refValue: string;
}

// NEW: Case Study
export interface CaseStudy {
  id: string;
  title: string;
  org: string;
  country: string;
  year: string;
  challenge: string;
  solution: string;
  results: string[];
  lessonsLearned: string[];
  sourceUrl: string;
}

// NEW: Statistical Comparison
export interface StatisticalComparison {
  metric: string;
  localValue: string;
  refValue: string;
  globalAvg: string;
  gap: string;
  trend: string;
  yearOverYear: string;
}

// NEW: Historical Timeline
export interface HistoricalMilestone {
  year: string;
  event: string;
  org: string;
  impact: string;
}

// NEW: Future Projection
export interface FutureProjection {
  year: string;
  scenario: string;
  expectedOutcome: string;
  requiredActions: string[];
  risks: string[];
}

// NEW: Detailed Source
export interface DetailedSource {
  id: string;
  title: string;
  author: string;
  year: string;
  org: string;
  url: string;
  type: string;
  summary: string;
  relevance: string;
}

// NEW: Stakeholder Analysis
export interface Stakeholder {
  name: string;
  role: string;
  interest: string;
  influence: string;
  expectations: string[];
  engagementStrategy: string;
}

// NEW: Cost Benefit Analysis
export interface CostBenefitItem {
  item: string;
  cost: string;
  benefit: string;
  roi: string;
  paybackPeriod: string;
  npv: string;
}

// NEW: Risk Matrix
export interface RiskMatrixItem {
  risk: string;
  probability: string;
  impact: string;
  score: string;
  mitigation: string;
  owner: string;
  status: string;
}

// NEW: SWOT Analysis
export interface SWOTAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

// NEW: Benchmarking Framework
export interface BenchmarkingFramework {
  phase: string;
  activities: string[];
  outputs: string[];
  duration: string;
  responsible: string;
  tools: string[];
}

export interface BenchmarkReport {
  initiativeTitle: string;
  orgName: string;
  sector: string;
  refNum: string;
  date: string;
  userType: string;

  // 01: Topic Introduction
  topicOverview: ProjectOverview;
  referenceOrgOverview: ProjectOverview;
  comparisonAspects: ComparisonAspect[];

  // 02: Administrative Data
  adminData: AdministrativeData;

  // 03: Executive Summary
  executiveSummary: {
    whyNow: string;
    whatFound: string;
    whatToDo: string;
    keyFindings: string[];
  };
  quickDecisions: string[];

  // 04: Comparison Indicators
  comparisonIndicators: ComparisonIndicator[];

  // 05: Reference Organization
  referenceOrgData: ReferenceOrgData;

  // 06: Regulatory Variables
  regulatoryVariables: RegulatoryVariable[];

  // 07: Best Practices
  bestPractices: BestPractice[];

  // NEW: 08: Case Studies
  caseStudies: CaseStudy[];

  // NEW: 09: Statistical Comparisons
  statisticalComparisons: StatisticalComparison[];

  // NEW: 10: Historical Timeline
  historicalTimeline: HistoricalMilestone[];

  // NEW: 11: Future Projections
  futureProjections: FutureProjection[];

  // NEW: 12: Detailed Sources
  detailedSources: DetailedSource[];

  // NEW: 13: Stakeholder Analysis
  stakeholders: Stakeholder[];

  // NEW: 14: Cost Benefit Analysis
  costBenefitAnalysis: CostBenefitItem[];

  // NEW: 15: Risk Matrix
  riskMatrix: RiskMatrixItem[];

  // NEW: 16: SWOT Analysis
  swotAnalysis: SWOTAnalysis;

  // NEW: 17: Benchmarking Framework
  benchmarkingFramework: BenchmarkingFramework[];

  // Keep existing fields for backward compatibility
  localOrgProfile: OrgProfile;
  referenceOrgProfile: OrgProfile;
  comparisonReason: string;
  comparisonAxes: string[];

  introduction: string;
  strategicContext: string;
  objectives: string[];
  scope: string;

  comparisonSections: ComparisonSection[];
  detailedAxes: ComparisonAxis[];

  kpiExecutives: KpiDetail[];
  kpiSummary: {
    overallLocal: string;
    overallRef: string;
    gapPercentage: string;
    trend: string;
  };

  strengths: Strength[];
  gapAnalysis: GapAnalysis[];
  developmentIdeas: DevelopmentIdea[];
  impactAssessment: ImpactAssessment[];

  recommendations: Recommendation[];
  actionPlan: ActionItem[];

  conclusion: string;
  comparisonSummary: string;
  expectedOutcomes: string[];
  riskMitigation: string[];

  sources: { text: string; url: string; type: string }[];

  aiExportPrompt: string;
}

export interface BenchmarkState {
  step: number;
  refNum: string;
  initiative: InitiativeData;
  practices: Practice[];
  kpis: Kpi[];
  report: BenchmarkReport | null;
  loading: boolean;
  error: string | null;
}