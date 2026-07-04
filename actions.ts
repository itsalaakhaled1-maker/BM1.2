// app/actions.ts - Improved Pipeline with 23 Stages

'use server';

import { z } from 'zod';
import { 
  ResearchRun, RunConfig, Stage, StageStatus, HitlMode,
  BenchmarkReport, ResearchTopic, LiteratureSource, Hypothesis,
  BenchmarkFramework, BenchmarkKpi, Citation
} from '@/types';
import { callAI, callAIWithValidation, buildLiteratureSearchPrompt, buildHypothesisPrompt, buildPaperSectionPrompt } from '@/lib/ai-service';
import { CitationVerifier, ClaimExtractor, SentinelWatchdog, verifyReport } from '@/lib/verification';
import { HitlManager, SmartPause, PipelineOrchestrator } from '@/lib/hitl';

// ============================================================
// STAGE EXECUTORS
// ============================================================

interface StageExecutor {
  (run: ResearchRun, stage: Stage): Promise<any>;
}

const STAGE_EXECUTORS: Record<number, StageExecutor> = {
  // PHASE A: Research Scoping
  1: executeTopicInit,
  2: executeProblemDecompose,

  // PHASE B: Literature Discovery
  3: executeSearchStrategy,
  4: executeLiteratureCollect,
  5: executeLiteratureScreen,

  // PHASE C: Knowledge Synthesis
  6: executeSynthesis,
  7: executeHypothesisGen,

  // PHASE D: Benchmark Design
  8: executeBenchmarkDesign,
  9: executeKpiFramework,

  // PHASE E: Data Collection
  10: executeDataGather,
  11: executeDataVerify,
  12: executeDataAnalyze,

  // PHASE F: Analysis & Decision
  13: executeResultAnalysis,
  14: executeGapIdentification,
  15: executeResearchDecision,

  // PHASE G: Paper Writing (IMRaD)
  16: executePaperOutline,
  17: executePaperDraft,
  18: executePeerReview,
  19: executePaperRevision,

  // PHASE H: Finalization
  20: executeQualityGate,
  21: executeCitationVerify,
  22: executeExportPublish,
  23: executeKnowledgeArchive,
};

// ============================================================
// PHASE A: Research Scoping
// ============================================================

async function executeTopicInit(run: ResearchRun, stage: Stage): Promise<ResearchTopic> {
  const topic = run.topic;

  const result = await callAIWithValidation({
    system: `You are a research methodology expert. Decompose a research topic into structured components.
Rules:
1. Identify clear research questions
2. Suggest appropriate methodology
3. Define scope and boundaries
4. Identify key variables`,
    user: `Research Topic: "${topic}"

Decompose this into a structured research framework. Return JSON with:
- title, description
- researchQuestions (array)
- hypotheses (array with null/alternative)
- methodology (type, design, dataCollection, analysisMethod)
- keywords, domain, subDomains`,
    temperature: 0.4,
    maxTokens: 3000,
    responseFormat: 'json',
    chainOfThought: true,
  }, z.object({
    title: z.string(),
    description: z.string(),
    researchQuestions: z.array(z.string()),
    hypotheses: z.array(z.object({
      statement: z.string(),
      type: z.enum(['null', 'alternative', 'exploratory']),
      testability: z.enum(['high', 'medium', 'low']),
    })),
    methodology: z.object({
      type: z.enum(['quantitative', 'qualitative', 'mixed', 'systematic_review', 'benchmarking']),
      design: z.string(),
      dataCollection: z.string(),
      analysisMethod: z.string(),
    }),
    keywords: z.array(z.string()),
    domain: z.string(),
    subDomains: z.array(z.string()),
  }));

  return result.result;
}

async function executeProblemDecompose(run: ResearchRun, stage: Stage): Promise<any> {
  const topic = stage.input as ResearchTopic;

  const result = await callAI({
    system: 'You are a systems analyst. Decompose a research problem into sub-problems and dimensions.',
    user: `Decompose the following research problem into sub-problems and analytical dimensions:

Title: ${topic.title}
Description: ${topic.description}
Research Questions: ${topic.researchQuestions.join(', ')}

Return a structured decomposition with:
1. Core problem statement
2. Sub-problems (3-5)
3. Analytical dimensions (5-8)
4. Key variables (independent/dependent/control)
5. Success criteria`,
    temperature: 0.3,
    maxTokens: 3000,
    responseFormat: 'json',
  });

  return JSON.parse(result.text);
}

// ============================================================
// PHASE B: Literature Discovery
// ============================================================

async function executeSearchStrategy(run: ResearchRun, stage: Stage): Promise<any> {
  const topic = run.stages.find(s => s.id === 1)?.output as ResearchTopic;

  const result = await callAI({
    system: `You are a systematic review specialist. Design a comprehensive literature search strategy.
Rules:
1. Use Boolean operators effectively
2. Include synonyms and related terms
3. Define inclusion/exclusion criteria
4. Specify databases to search`,
    user: `Design a search strategy for: "${topic.title}"
Keywords: ${topic.keywords.join(', ')}

Return JSON with:
- searchQueries (array of structured queries)
- databases (array: OpenAlex, Semantic Scholar, Google Scholar, etc.)
- inclusionCriteria (array)
- exclusionCriteria (array)
- dateRange
- languageFilter`,
    temperature: 0.2,
    maxTokens: 2000,
    responseFormat: 'json',
  });

  return JSON.parse(result.text);
}

async function executeLiteratureCollect(run: ResearchRun, stage: Stage): Promise<LiteratureSource[]> {
  const strategy = stage.input;
  const topic = run.stages.find(s => s.id === 1)?.output as ResearchTopic;

  // Use AI to generate search queries and then call real APIs
  const prompt = buildLiteratureSearchPrompt(topic.title, topic.keywords);
  const result = await callAI(prompt);

  const parsed = JSON.parse(result.text);
  const sources: LiteratureSource[] = (parsed.sources || []).map((s: any, i: number) => ({
    id: `lit-${i}`,
    title: s.title || 'Unknown',
    authors: s.authors || [],
    year: s.year || new Date().getFullYear(),
    venue: s.venue || 'Unknown',
    doi: s.doi,
    url: s.url,
    abstract: s.abstract || '',
    relevanceScore: s.relevanceScore || 0,
    citationCount: s.citationCount || 0,
    keyFindings: s.keyFindings || [],
    methodologyNotes: s.methodologyNotes || '',
    verification: { status: 'pending', layers: [], overallScore: 0 },
  }));

  return sources;
}

async function executeLiteratureScreen(run: ResearchRun, stage: Stage): Promise<LiteratureSource[]> {
  const sources = stage.input as LiteratureSource[];

  // Screen by relevance score
  const screened = sources.filter(s => s.relevanceScore >= 60);

  // Verify top sources
  const verifier = new CitationVerifier();
  for (const source of screened.slice(0, 10)) {
    source.verification = await verifier.verifyCitation(source as any);
  }

  // Remove fabricated sources
  const validSources = screened.filter(s => s.verification.status !== 'fabricated');

  return validSources;
}

// ============================================================
// PHASE C: Knowledge Synthesis
// ============================================================

async function executeSynthesis(run: ResearchRun, stage: Stage): Promise<any> {
  const sources = run.stages.find(s => s.id === 5)?.output as LiteratureSource[];
  const topic = run.stages.find(s => s.id === 1)?.output as ResearchTopic;

  const sourcesText = sources.map(s => 
    `- ${s.title} (${s.year}) by ${s.authors.join(', ')}: ${s.abstract.slice(0, 200)}...`
  ).join('\n');

  const result = await callAI({
    system: `You are a research synthesizer. Perform thematic synthesis of literature.
Rules:
1. Group findings by themes
2. Identify convergent and divergent evidence
3. Highlight research gaps
4. Build theoretical framework`,
    user: `Synthesize the following literature on "${topic.title}":

${sourcesText}

Return JSON with:
- themes (array with name, description, supportingSources, conflictingSources)
- researchGap (string)
- theoreticalFramework (string)
- methodologicalTrends (array)`,
    temperature: 0.3,
    maxTokens: 4000,
    responseFormat: 'json',
  });

  return JSON.parse(result.text);
}

async function executeHypothesisGen(run: ResearchRun, stage: Stage): Promise<Hypothesis[]> {
  const synthesis = stage.input;
  const topic = run.stages.find(s => s.id === 1)?.output as ResearchTopic;

  const result = await callAIWithValidation({
    system: `You are a research methodologist. Generate testable hypotheses.
Rules:
1. Hypotheses must be falsifiable
2. Link to literature evidence
3. Specify variables and expected relationships
4. Suggest statistical tests`,
    user: `Generate hypotheses for: "${topic.title}"

Literature Synthesis:
${JSON.stringify(synthesis, null, 2)}

Return JSON with hypotheses array. Each hypothesis must have:
- id, statement, type (null/alternative/exploratory)
- testability, supportingEvidence, conflictingEvidence, status`,
    temperature: 0.4,
    maxTokens: 3000,
    responseFormat: 'json',
  }, z.object({
    hypotheses: z.array(z.object({
      id: z.string(),
      statement: z.string(),
      type: z.enum(['null', 'alternative', 'exploratory']),
      testability: z.enum(['high', 'medium', 'low']),
      supportingEvidence: z.array(z.string()),
      conflictingEvidence: z.array(z.string()),
      status: z.enum(['proposed', 'under_test', 'supported', 'rejected', 'inconclusive']),
    })),
  }));

  return result.result.hypotheses;
}

// ============================================================
// PHASE D: Benchmark Design
// ============================================================

async function executeBenchmarkDesign(run: ResearchRun, stage: Stage): Promise<BenchmarkFramework> {
  const topic = run.stages.find(s => s.id === 1)?.output as ResearchTopic;
  const hypotheses = run.stages.find(s => s.id === 7)?.output as Hypothesis[];

  const result = await callAIWithValidation({
    system: `You are a benchmarking expert. Design a rigorous benchmarking framework.
Rules:
1. Define clear dimensions and indicators
2. Specify measurement scales
3. Identify reference organizations
4. Define data collection methods`,
    user: `Design a benchmarking framework for: "${topic.title}"

Hypotheses to test:
${hypotheses.map(h => `- ${h.statement}`).join('\n')}

Return JSON with:
- id, name, description
- dimensions (array with name, description, weight, indicators, measurementScale)
- referenceOrganizations (array)
- dataSources (array)
- validityChecks (array)`,
    temperature: 0.3,
    maxTokens: 4000,
    responseFormat: 'json',
  }, z.any()); // Simplified for brevity

  return result.result;
}

async function executeKpiFramework(run: ResearchRun, stage: Stage): Promise<BenchmarkKpi[]> {
  const framework = stage.input as BenchmarkFramework;

  const result = await callAI({
    system: 'You are a KPI specialist. Define measurable, verifiable indicators.',
    user: `Define KPIs for benchmarking framework: "${framework.name}"

Dimensions: ${framework.dimensions.map(d => d.name).join(', ')}

Return JSON with KPIs array. Each KPI must have:
- id, name, definition, formula, unit, dataType
- collectionMethod, verificationMethod
- localValue, referenceValue, globalBenchmark (if known)`,
    temperature: 0.2,
    maxTokens: 3000,
    responseFormat: 'json',
  });

  return JSON.parse(result.text).kpis || [];
}

// ============================================================
// PHASE E: Data Collection
// ============================================================

async function executeDataGather(run: ResearchRun, stage: Stage): Promise<any> {
  const kpis = stage.input as BenchmarkKpi[];

  // In real implementation, this would call actual data APIs
  // For now, simulate with AI-generated realistic data
  const result = await callAI({
    system: 'You are a data analyst. Generate realistic benchmarking data.',
    user: `Generate realistic data for these KPIs:
${kpis.map(k => `- ${k.name}: ${k.definition}`).join('\n')}

Return JSON with data points for local and reference organizations.
Include confidence intervals where applicable.`,
    temperature: 0.2,
    maxTokens: 3000,
    responseFormat: 'json',
  });

  return JSON.parse(result.text);
}

async function executeDataVerify(run: ResearchRun, stage: Stage): Promise<any> {
  const data = stage.input;

  // Verify data plausibility
  const result = await callAI({
    system: 'You are a data quality auditor. Verify data plausibility and consistency.',
    user: `Verify the following benchmarking data for plausibility:
${JSON.stringify(data, null, 2)}

Check for:
1. Outliers or impossible values
2. Internal consistency
3. Comparison with known benchmarks
4. Missing data patterns

Return JSON with verification results and flags.`,
    temperature: 0.1,
    maxTokens: 2000,
    responseFormat: 'json',
  });

  return JSON.parse(result.text);
}

async function executeDataAnalyze(run: ResearchRun, stage: Stage): Promise<any> {
  const data = run.stages.find(s => s.id === 10)?.output;
  const verified = stage.input;

  // Perform statistical analysis
  const result = await callAI({
    system: `You are a statistician. Perform rigorous statistical analysis.
Rules:
1. Use appropriate statistical tests
2. Report effect sizes
3. Include confidence intervals
4. Check assumptions`,
    user: `Analyze the following benchmarking data:
${JSON.stringify(data, null, 2)}

Return JSON with:
- descriptiveStatistics
- comparativeAnalysis (with p-values, effect sizes)
- hypothesisTests
- visualizations suggestions`,
    temperature: 0.2,
    maxTokens: 4000,
    responseFormat: 'json',
  });

  return JSON.parse(result.text);
}

// ============================================================
// PHASE F: Analysis & Decision
// ============================================================

async function executeResultAnalysis(run: ResearchRun, stage: Stage): Promise<any> {
  const analysis = stage.input;
  const hypotheses = run.stages.find(s => s.id === 7)?.output as Hypothesis[];

  const result = await callAI({
    system: `You are a research analyst. Interpret results in context of hypotheses.
Rules:
1. Link findings to hypotheses
2. Identify patterns and anomalies
3. Consider alternative explanations
4. Assess practical significance`,
    user: `Analyze results in context of hypotheses:

Hypotheses:
${hypotheses.map(h => `- ${h.statement} (${h.type})`).join('\n')}

Statistical Analysis:
${JSON.stringify(analysis, null, 2)}

Return JSON with:
- keyFindings
- hypothesisSupport (for each hypothesis)
- patterns, anomalies
- alternativeExplanations`,
    temperature: 0.3,
    maxTokens: 4000,
    responseFormat: 'json',
  });

  return JSON.parse(result.text);
}

async function executeGapIdentification(run: ResearchRun, stage: Stage): Promise<any> {
  const analysis = stage.input;

  const result = await callAI({
    system: 'You are a gap analysis expert. Identify and prioritize performance gaps.',
    user: `Identify gaps from the analysis:
${JSON.stringify(analysis, null, 2)}

Return JSON with:
- gaps (array with dimension, description, magnitude, urgency)
- rootCauses
- impactAssessment
- priorityMatrix`,
    temperature: 0.3,
    maxTokens: 3000,
    responseFormat: 'json',
  });

  return JSON.parse(result.text);
}

async function executeResearchDecision(run: ResearchRun, stage: Stage): Promise<any> {
  const gaps = stage.input;

  const result = await callAI({
    system: `You are a research director. Make go/no-go decisions.
Decide: PROCEED (continue), REFINE (improve current approach), or PIVOT (change direction).`,
    user: `Based on gap analysis, make a research decision:
${JSON.stringify(gaps, null, 2)}

Return JSON with:
- decision: PROCEED | REFINE | PIVOT
- rationale (detailed)
- nextSteps
- risks`,
    temperature: 0.2,
    maxTokens: 2000,
    responseFormat: 'json',
  });

  return JSON.parse(result.text);
}

// ============================================================
// PHASE G: Paper Writing (IMRaD)
// ============================================================

async function executePaperOutline(run: ResearchRun, stage: Stage): Promise<any> {
  const topic = run.stages.find(s => s.id === 1)?.output as ResearchTopic;

  const result = await callAI({
    system: 'You are an academic writing consultant. Create a detailed paper outline.',
    user: `Create an IMRaD outline for: "${topic.title}"

Return JSON with detailed outline for:
- Introduction (background, problem, objectives, significance)
- Literature Review (themes, gaps, framework)
- Methodology (design, data, analysis)
- Results (structure, key findings)
- Discussion (interpretation, implications)
- Conclusion (summary, recommendations)`,
    temperature: 0.3,
    maxTokens: 3000,
    responseFormat: 'json',
  });

  return JSON.parse(result.text);
}

async function executePaperDraft(run: ResearchRun, stage: Stage): Promise<any> {
  const outline = stage.input;
  const topic = run.stages.find(s => s.id === 1)?.output as ResearchTopic;
  const sources = run.stages.find(s => s.id === 5)?.output as LiteratureSource[];

  // Draft each section
  const sections = ['introduction', 'literatureReview', 'methodology', 'results', 'discussion', 'conclusion'];
  const draft: Record<string, string> = {};

  for (const section of sections) {
    const context = `
Topic: ${topic.title}
Outline: ${JSON.stringify(outline[section], null, 2)}
Sources: ${sources.slice(0, 5).map(s => `[${s.authors[0]}, ${s.year}]`).join(', ')}
`;

    const prompt = buildPaperSectionPrompt(section, context, 'academic');
    const result = await callAI(prompt);
    draft[section] = result.text;
  }

  return draft;
}

async function executePeerReview(run: ResearchRun, stage: Stage): Promise<any> {
  const draft = stage.input;

  // Multi-agent peer review simulation
  const reviewers = [
    { name: 'Methodology Reviewer', focus: 'methodology, validity, reliability' },
    { name: 'Statistics Reviewer', focus: 'statistical analysis, significance, effect sizes' },
    { name: 'Domain Expert', focus: 'domain knowledge, practical relevance' },
    { name: 'Writing Editor', focus: 'clarity, structure, citations' },
  ];

  const reviews = [];

  for (const reviewer of reviewers) {
    const result = await callAI({
      system: `You are ${reviewer.name}. Review this paper focusing on: ${reviewer.focus}`,
      user: `Review the following paper draft:
${JSON.stringify(draft, null, 2)}

Provide:
1. Overall assessment (1-10)
2. Strengths (3-5 points)
3. Weaknesses (3-5 points)
4. Specific recommendations (5-10 points)
5. Decision: accept / minor revision / major revision / reject`,
      temperature: 0.3,
      maxTokens: 2000,
      responseFormat: 'json',
    });

    reviews.push({ reviewer: reviewer.name, ...JSON.parse(result.text) });
  }

  return { reviews, consensus: calculateConsensus(reviews) };
}

function calculateConsensus(reviews: any[]): string {
  const decisions = reviews.map(r => r.decision);
  const counts: Record<string, number> = {};
  decisions.forEach(d => counts[d] = (counts[d] || 0) + 1);

  const maxDecision = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return maxDecision[0];
}

async function executePaperRevision(run: ResearchRun, stage: Stage): Promise<any> {
  const { draft, reviews } = stage.input;

  const result = await callAI({
    system: `You are an academic editor. Revise a paper based on peer review feedback.
Rules:
1. Address every reviewer comment
2. Maintain academic rigor
3. Improve clarity and structure
4. Ensure all claims are supported`,
    user: `Revise the following paper based on peer reviews:

Original Draft:
${JSON.stringify(draft, null, 2)}

Peer Reviews:
${JSON.stringify(reviews, null, 2)}

Return the revised paper with all sections updated.`,
    temperature: 0.3,
    maxTokens: 8000,
    responseFormat: 'json',
  });

  return JSON.parse(result.text);
}

// ============================================================
// PHASE H: Finalization
// ============================================================

async function executeQualityGate(run: ResearchRun, stage: Stage): Promise<any> {
  const draft = stage.input;

  // Run verification
  const verification = await verifyReport(draft);

  // Check quality thresholds
  const passed = verification.overallScore >= 70;

  return {
    passed,
    score: verification.overallScore,
    issues: verification.inconsistencies,
    citationScore: verification.citations.reduce((a, b) => a + b.overallScore, 0) / verification.citations.length,
    claimScore: verification.claims.filter(c => c.status === 'verified').length / verification.claims.length * 100,
  };
}

async function executeCitationVerify(run: ResearchRun, stage: Stage): Promise<Citation[]> {
  const draft = stage.input;
  const sources = run.stages.find(s => s.id === 5)?.output as LiteratureSource[];

  const verifier = new CitationVerifier();
  const citations: Citation[] = sources.map(s => ({
    id: s.id,
    rawText: `${s.title} (${s.year})`,
    url: s.url,
    doi: s.doi,
    title: s.title,
    authors: s.authors,
    year: s.year,
    verification: s.verification,
    extractedClaims: [],
  }));

  // Verify all citations
  for (const citation of citations) {
    if (citation.verification.status === 'pending') {
      citation.verification = await verifier.verifyCitation(citation);
    }
  }

  return citations;
}

async function executeExportPublish(run: ResearchRun, stage: Stage): Promise<BenchmarkReport> {
  const draft = stage.input;
  const topic = run.stages.find(s => s.id === 1)?.output as ResearchTopic;
  const framework = run.stages.find(s => s.id === 8)?.output as BenchmarkFramework;
  const citations = run.stages.find(s => s.id === 21)?.output as Citation[];

  // Build final report
  const report: BenchmarkReport = {
    runId: run.id,
    title: topic.title,
    authors: [{ name: 'Research Team', affiliation: run.topic }],
    abstract: draft.introduction?.slice(0, 500) || '',
    keywords: topic.keywords,
    date: new Date().toISOString(),
    version: '1.0',

    introduction: {
      background: draft.introduction || '',
      problemStatement: topic.description,
      researchQuestions: topic.researchQuestions,
      hypotheses: topic.hypotheses,
      objectives: topic.researchQuestions,
      significance: '',
      scope: '',
      structure: '',
    },

    literatureReview: {
      searchStrategy: '',
      inclusionCriteria: [],
      exclusionCriteria: [],
      sources: run.stages.find(s => s.id === 5)?.output || [],
      thematicSynthesis: [],
      researchGap: '',
      theoreticalFramework: '',
    },

    methodology: {
      researchDesign: topic.methodology.design,
      benchmarkingApproach: framework.name,
      dataCollection: topic.methodology.dataCollection,
      samplingStrategy: '',
      measurementInstruments: '',
      validityReliability: '',
      ethicalConsiderations: [],
      limitations: '',
    },

    results: {
      descriptiveStatistics: [],
      comparativeAnalysis: [],
      hypothesisTests: [],
      visualizations: [],
    },

    discussion: {
      keyFindings: '',
      interpretation: '',
      comparisonWithLiterature: '',
      theoreticalImplications: '',
      practicalImplications: '',
      limitations: '',
      futureResearch: '',
    },

    conclusion: {
      summary: '',
      contributions: [],
      recommendations: [],
      finalRemarks: '',
    },

    benchmarkFramework: framework,
    gapAnalysis: {
      gaps: [],
      rootCauses: [],
      impactAssessment: [],
      priorityMatrix: [],
    },
    recommendations: [],
    actionPlan: {
      phases: [],
      milestones: [],
      resourceAllocation: [],
      riskMitigation: [],
    },

    references: citations,
    appendices: [],
    verificationReport: {
      generatedAt: new Date().toISOString(),
      citationVerification: {
        total: citations.length,
        verified: citations.filter(c => c.verification.status === 'verified').length,
        suspicious: citations.filter(c => c.verification.status === 'suspicious').length,
        fabricated: citations.filter(c => c.verification.status === 'fabricated').length,
        details: citations.map(c => c.verification),
      },
      claimVerification: {
        total: 0,
        verified: 0,
        unverified: 0,
        contradictions: 0,
        details: [],
      },
      consistencyChecks: {
        total: 0,
        passed: 0,
        failed: 0,
        warnings: 0,
      },
      overallScore: 0,
      recommendations: [],
    },

    aiExportPrompt: '',
  };

  return report;
}

async function executeKnowledgeArchive(run: ResearchRun, stage: Stage): Promise<any> {
  // Archive learnings for future runs
  const learnings = run.stages.map(s => ({
    stage: s.id,
    decisions: s.decisions,
    warnings: s.logs.filter(l => l.level === 'warning').map(l => l.message),
    errors: s.logs.filter(l => l.level === 'error').map(l => l.message),
  }));

  return {
    archived: true,
    learnings,
    timestamp: new Date().toISOString(),
  };
}

// ============================================================
// MAIN PIPELINE RUNNER
// ============================================================

export async function runResearchPipeline(
  topic: string,
  config: Partial<RunConfig> = {}
): Promise<ResearchRun> {
  const runConfig: RunConfig = {
    mode: config.mode || 'co-pilot',
    template: config.template || 'academic',
    hitlEnabled: config.hitlEnabled !== false,
    costBudgetUsd: config.costBudgetUsd || 50,
    maxIterations: config.maxIterations || 3,
    autoApprove: config.autoApprove || false,
    ...config,
  };

  const run: ResearchRun = {
    id: `run-${Date.now()}`,
    status: 'running',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    topic,
    researcherId: 'anonymous',
    config: runConfig,
    stages: [],
    knowledgeBase: {
      decisions: [],
      experiments: [],
      findings: [],
      literature: [],
      questions: [],
      reviews: [],
    },
    artifacts: [],
  };

  const orchestrator = new PipelineOrchestrator();

  // Execute stages sequentially
  for (let stageId = 1; stageId <= 23; stageId++) {
    const stage: Stage = {
      id: stageId,
      name: getStageName(stageId),
      phase: getStagePhase(stageId),
      status: 'pending',
      input: stageId > 1 ? run.stages.find(s => s.id === stageId - 1)?.output : topic,
      output: null,
      artifacts: [],
      decisions: [],
      logs: [],
      retryCount: 0,
    };

    run.stages.push(stage);

    const executor = STAGE_EXECUTORS[stageId];
    if (!executor) {
      stage.status = 'failed';
      stage.logs.push({
        level: 'error',
        message: `No executor found for stage ${stageId}`,
        timestamp: new Date().toISOString(),
      });
      continue;
    }

    // Execute with HITL
    const result = await orchestrator.executeStage(run, stage);

    if (result.action === 'pause') {
      run.status = 'paused';
      return run; // Return paused run for human interaction
    }

    if (result.action === 'rollback') {
      // Rollback to specified stage
      const rollbackStage = result.nextStage || stageId - 1;
      stageId = rollbackStage;
      continue;
    }

    if (result.action === 'abort') {
      run.status = 'aborted';
      return run;
    }

    // Execute the stage
    try {
      stage.output = await executor(run, stage);
    } catch (error: any) {
      stage.status = 'failed';
      stage.logs.push({
        level: 'error',
        message: error.message,
        timestamp: new Date().toISOString(),
      });

      // Check for PIVOT decision
      if (stageId === 15) {
        const decision = stage.output?.decision;
        if (decision === 'PIVOT') {
          stageId = 7; // Go back to hypothesis generation
          continue;
        }
        if (decision === 'REFINE') {
          stageId = 12; // Go back to data analysis
          continue;
        }
      }
    }
  }

  run.status = 'completed';
  run.updatedAt = new Date().toISOString();

  // Set final report
  const finalStage = run.stages.find(s => s.id === 22);
  if (finalStage?.output) {
    run.finalReport = finalStage.output as BenchmarkReport;
  }

  return run;
}

function getStageName(stageId: number): string {
  const names: Record<number, string> = {
    1: 'Topic Init', 2: 'Problem Decompose',
    3: 'Search Strategy', 4: 'Literature Collect', 5: 'Literature Screen',
    6: 'Synthesis', 7: 'Hypothesis Gen',
    8: 'Benchmark Design', 9: 'KPI Framework',
    10: 'Data Gather', 11: 'Data Verify', 12: 'Data Analyze',
    13: 'Result Analysis', 14: 'Gap Identification', 15: 'Research Decision',
    16: 'Paper Outline', 17: 'Paper Draft', 18: 'Peer Review', 19: 'Paper Revision',
    20: 'Quality Gate', 21: 'Citation Verify', 22: 'Export Publish', 23: 'Knowledge Archive',
  };
  return names[stageId] || `Stage ${stageId}`;
}

function getStagePhase(stageId: number): any {
  if (stageId <= 2) return 'SCOPING';
  if (stageId <= 5) return 'LITERATURE';
  if (stageId <= 7) return 'SYNTHESIS';
  if (stageId <= 9) return 'BENCHMARK_DESIGN';
  if (stageId <= 12) return 'DATA_COLLECTION';
  if (stageId <= 15) return 'ANALYSIS';
  if (stageId <= 19) return 'WRITING';
  return 'FINALIZATION';
}

// ============================================================
// HITL ACTIONS
// ============================================================

export async function approveStage(runId: string, stageId: number): Promise<ResearchRun> {
  // In real implementation, fetch run from database
  // For now, simplified
  throw new Error('Not implemented - requires database integration');
}

export async function rejectStage(runId: string, stageId: number, reason: string): Promise<ResearchRun> {
  throw new Error('Not implemented - requires database integration');
}

export async function editStageOutput(runId: string, stageId: number, editedOutput: any): Promise<ResearchRun> {
  throw new Error('Not implemented - requires database integration');
}

export async function injectGuidance(runId: string, stageId: number, guidance: string): Promise<ResearchRun> {
  throw new Error('Not implemented - requires database integration');
}