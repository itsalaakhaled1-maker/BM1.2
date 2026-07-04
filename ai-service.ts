// lib/ai-service.ts - Improved with Verification & Better Error Handling

'use server';

import { z } from 'zod';
import { extractJsonFromText } from './utils';

// ============================================================
// CONFIGURATION
// ============================================================

interface AIConfig {
  provider: 'groq' | 'mistral' | 'github' | 'openrouter';
  model: string;
  apiKey: string;
  baseUrl?: string;
  maxRetries: number;
  timeoutMs: number;
  rateLimitRpm: number;
}

const PROVIDERS: Record<string, AIConfig> = {
  groq1: {
    provider: 'groq',
    model: 'llama-3.3-70b-versatile',
    apiKey: process.env.GROQ_API_KEY || '',
    maxRetries: 3,
    timeoutMs: 60000,
    rateLimitRpm: 30,
  },
  groq2: {
    provider: 'groq',
    model: 'llama-3.3-70b-versatile',
    apiKey: process.env.GROQ_API_KEY_2 || '',
    maxRetries: 3,
    timeoutMs: 60000,
    rateLimitRpm: 30,
  },
  mistral: {
    provider: 'mistral',
    model: 'mistral-small-latest',
    apiKey: process.env.MISTRAL_API_KEY || '',
    maxRetries: 2,
    timeoutMs: 60000,
    rateLimitRpm: 20,
  },
  github: {
    provider: 'github',
    model: 'Meta-Llama-3.1-70B-Instruct',
    apiKey: process.env.GITHUB_TOKEN || '',
    maxRetries: 2,
    timeoutMs: 60000,
    rateLimitRpm: 15,
  },
};

// ============================================================
// RATE LIMITER
// ============================================================

class RateLimiter {
  private timestamps: Map<string, number[]> = new Map();

  async waitForSlot(providerKey: string, rpm: number): Promise<void> {
    const now = Date.now();
    const windowMs = 60000;
    const timestamps = this.timestamps.get(providerKey) || [];

    // Clean old timestamps
    const validTimestamps = timestamps.filter(t => now - t < windowMs);

    if (validTimestamps.length >= rpm) {
      const oldestTimestamp = validTimestamps[0];
      const waitTime = windowMs - (now - oldestTimestamp) + 100;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }

    validTimestamps.push(now);
    this.timestamps.set(providerKey, validTimestamps);
  }
}

const rateLimiter = new RateLimiter();

// ============================================================
// CIRCUIT BREAKER
// ============================================================

class CircuitBreaker {
  private failures: Map<string, number> = new Map();
  private lastFailure: Map<string, number> = new Map();
  private readonly threshold = 5;
  private readonly resetTimeoutMs = 60000;

  isOpen(providerKey: string): boolean {
    const failures = this.failures.get(providerKey) || 0;
    const lastFailure = this.lastFailure.get(providerKey) || 0;

    if (failures >= this.threshold) {
      const now = Date.now();
      if (now - lastFailure < this.resetTimeoutMs) {
        return true;
      }
      // Reset after timeout
      this.failures.set(providerKey, 0);
    }
    return false;
  }

  recordFailure(providerKey: string): void {
    const current = this.failures.get(providerKey) || 0;
    this.failures.set(providerKey, current + 1);
    this.lastFailure.set(providerKey, Date.now());
  }

  recordSuccess(providerKey: string): void {
    this.failures.set(providerKey, 0);
  }
}

const circuitBreaker = new CircuitBreaker();

// ============================================================
// PROMPT ENGINEERING
// ============================================================

export interface PromptConfig {
  system: string;
  user: string;
  temperature: number;
  maxTokens: number;
  responseFormat?: 'json' | 'text';
  schema?: z.ZodSchema;
  fewShots?: { role: 'user' | 'assistant'; content: string }[];
  chainOfThought?: boolean;
}

function buildPrompt(config: PromptConfig): { messages: any[]; body: any } {
  const messages = [];

  // System prompt with chain-of-thought if enabled
  let systemPrompt = config.system;
  if (config.chainOfThought) {
    systemPrompt += `\n\nBefore responding, think step by step:
1. Analyze the problem carefully
2. Consider multiple perspectives
3. Evaluate evidence
4. Formulate your response
5. Verify consistency`;
  }
  messages.push({ role: 'system', content: systemPrompt });

  // Few-shot examples
  if (config.fewShots) {
    for (const shot of config.fewShots) {
      messages.push({ role: shot.role, content: shot.content });
    }
  }

  // User prompt
  messages.push({ role: 'user', content: config.user });

  const body: any = {
    model: '', // Set by provider
    messages,
    temperature: config.temperature,
    max_tokens: config.maxTokens,
  };

  if (config.responseFormat === 'json') {
    body.response_format = { type: 'json_object' };
  }

  return { messages, body };
}

// ============================================================
// PROVIDER IMPLEMENTATIONS
// ============================================================

async function callProvider(
  config: AIConfig,
  promptConfig: PromptConfig,
  providerKey: string
): Promise<string> {
  // Check circuit breaker
  if (circuitBreaker.isOpen(providerKey)) {
    throw new Error(`Circuit breaker OPEN for ${providerKey}`);
  }

  // Rate limiting
  await rateLimiter.waitForSlot(providerKey, config.rateLimitRpm);

  const { body: baseBody } = buildPrompt(promptConfig);

  const urls: Record<string, string> = {
    groq: 'https://api.groq.com/openai/v1/chat/completions',
    mistral: 'https://api.mistral.ai/v1/chat/completions',
    github: 'https://models.inference.ai.azure.com/chat/completions',
  };

  const url = urls[config.provider];
  const body = { ...baseBody, model: config.model };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), config.timeoutMs);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(`${config.provider} HTTP ${res.status}: ${JSON.stringify(err)}`);
    }

    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || '';

    if (!text) {
      throw new Error(`${config.provider}: Empty response`);
    }

    // Record success
    circuitBreaker.recordSuccess(providerKey);

    return text;
  } catch (error) {
    circuitBreaker.recordFailure(providerKey);
    throw error;
  }
}

// ============================================================
// MAIN AI CALLER WITH FALLBACK
// ============================================================

export interface AICallResult {
  text: string;
  provider: string;
  model: string;
  tokensUsed?: number;
  latencyMs: number;
}

export async function callAI(promptConfig: PromptConfig): Promise<AICallResult> {
  const startTime = Date.now();
  const errors: string[] = [];

  // Priority order: groq1 → groq2 → mistral → github
  const providerOrder = ['groq1', 'groq2', 'mistral', 'github'];

  for (const providerKey of providerOrder) {
    const config = PROVIDERS[providerKey];

    if (!config.apiKey) {
      errors.push(`${providerKey}: No API key`);
      continue;
    }

    // Retry logic
    for (let attempt = 0; attempt < config.maxRetries; attempt++) {
      try {
        console.log(`[AI] Trying ${providerKey} (attempt ${attempt + 1}/${config.maxRetries})...`);

        const text = await callProvider(config, promptConfig, providerKey);

        const latencyMs = Date.now() - startTime;
        console.log(`[AI] ${providerKey} SUCCESS in ${latencyMs}ms`);

        return {
          text,
          provider: config.provider,
          model: config.model,
          latencyMs,
        };
      } catch (e: any) {
        const errorMsg = `${providerKey} attempt ${attempt + 1}: ${e.message}`;
        errors.push(errorMsg);
        console.log(`[AI] ${errorMsg}`);

        // Exponential backoff
        if (attempt < config.maxRetries - 1) {
          const backoffMs = Math.pow(2, attempt) * 1000;
          await new Promise(resolve => setTimeout(resolve, backoffMs));
        }
      }
    }
  }

  throw new Error(`All AI providers failed after retries. Details: ${errors.join(' | ')}`);
}

// ============================================================
// STRUCTURED OUTPUT WITH VALIDATION
// ============================================================

export async function callAIWithValidation<T>(
  promptConfig: PromptConfig,
  schema: z.ZodSchema<T>,
  maxValidationRetries: number = 2
): Promise<{ result: T; metadata: AICallResult }> {
  let lastError: string = '';

  for (let attempt = 0; attempt <= maxValidationRetries; attempt++) {
    try {
      const metadata = await callAI(promptConfig);
      const parsed = extractJsonFromText(metadata.text);

      if (!parsed) {
        throw new Error('Failed to parse AI response as JSON');
      }

      // Validate with Zod
      const result = schema.parse(parsed);

      return { result, metadata };
    } catch (e: any) {
      lastError = e.message;
      console.log(`[AI Validation] Attempt ${attempt + 1} failed: ${lastError}`);

      if (attempt < maxValidationRetries) {
        // Enhance prompt with error feedback
        promptConfig.user += `\n\nPrevious attempt failed with error: ${lastError}. Please fix and try again.`;
      }
    }
  }

  throw new Error(`AI validation failed after ${maxValidationRetries + 1} attempts. Last error: ${lastError}`);
}

// ============================================================
// SPECIALIZED PROMPT BUILDERS
// ============================================================

export function buildLiteratureSearchPrompt(topic: string, keywords: string[]): PromptConfig {
  return {
    system: `You are an expert research librarian specializing in systematic literature reviews.
Your task is to search for and identify relevant academic sources.
Rules:
1. Only include REAL, verifiable sources
2. Provide DOI or URL for every source
3. Include publication year, authors, and venue
4. Rate relevance 0-100
5. If uncertain about a source, mark it as "unverified"`,
    user: `Search for academic literature on: "${topic}"
Keywords: ${keywords.join(', ')}

Return JSON with this structure:
{
  "sources": [
    {
      "title": "...",
      "authors": ["..."],
      "year": 2024,
      "venue": "...",
      "doi": "...",
      "url": "...",
      "abstract": "...",
      "relevanceScore": 85,
      "keyFindings": ["..."],
      "verificationStatus": "verified"
    }
  ]
}`,
    temperature: 0.2,
    maxTokens: 4000,
    responseFormat: 'json',
    chainOfThought: true,
  };
}

export function buildHypothesisPrompt(topic: string, literature: string): PromptConfig {
  return {
    system: `You are a research methodologist. Generate testable hypotheses based on literature review.
Rules:
1. Hypotheses must be falsifiable
2. Clearly state null and alternative hypotheses
3. Identify independent and dependent variables
4. Suggest appropriate statistical tests`,
    user: `Based on the following literature summary, generate research hypotheses for: "${topic}"

Literature Summary:
${literature}

Return JSON with hypotheses array.`,
    temperature: 0.4,
    maxTokens: 3000,
    responseFormat: 'json',
    chainOfThought: true,
  };
}

export function buildPaperSectionPrompt(
  section: string,
  context: string,
  style: 'academic' | 'formal' = 'academic'
): PromptConfig {
  const styleGuide = style === 'academic' 
    ? 'Use academic IMRaD style. Cite sources using [Author, Year] format. Include methodological rigor.'
    : 'Use formal administrative style. Focus on actionable recommendations.';

  return {
    system: `You are an expert academic writer. ${styleGuide}
Rules:
1. Every claim must be supported by evidence or cited sources
2. Use precise, technical language
3. Avoid vague generalizations
4. Include specific numbers and data where possible
5. Acknowledge limitations and uncertainties`,
    user: `Write the ${section} section for a benchmarking research paper.

Context:
${context}

Return well-structured text with proper citations.`,
    temperature: 0.3,
    maxTokens: 4000,
    responseFormat: 'text',
    chainOfThought: true,
  };
}

export function buildVerificationPrompt(claims: string[]): PromptConfig {
  return {
    system: `You are a fact-checking specialist. Verify the following claims against your knowledge.
For each claim:
1. State if it is TRUE, FALSE, or UNCERTAIN
2. Provide supporting evidence or contradiction
3. Suggest sources for verification`,
    user: `Verify these claims:\n${claims.map((c, i) => `${i + 1}. ${c}`).join('\n')}

Return JSON with verification results.`,
    temperature: 0.1,
    maxTokens: 3000,
    responseFormat: 'json',
  };
}