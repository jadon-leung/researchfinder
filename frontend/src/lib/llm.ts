const STORAGE_KEY = "researchfinder_api_key";
const PROVIDER_KEY = "researchfinder_provider";

export type LLMProvider = "openai" | "anthropic";

export interface LLMConfig {
  apiKey: string;
  provider: LLMProvider;
}

export function getStoredConfig(): LLMConfig | null {
  if (typeof window === "undefined") return null;
  
  const apiKey = localStorage.getItem(STORAGE_KEY);
  const provider = localStorage.getItem(PROVIDER_KEY) as LLMProvider | null;
  
  if (!apiKey) return null;
  
  return {
    apiKey,
    provider: provider || "openai",
  };
}

export function saveConfig(config: LLMConfig): void {
  localStorage.setItem(STORAGE_KEY, config.apiKey);
  localStorage.setItem(PROVIDER_KEY, config.provider);
}

export function clearConfig(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(PROVIDER_KEY);
}

export function hasApiKey(): boolean {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem(STORAGE_KEY);
}

export type SummaryType =
  | "tldr"
  | "problem"
  | "method"
  | "key_results"
  | "why_it_matters";

export type DetailType = "problem" | "method" | "key_results" | "why_it_matters";

const DETAIL_TYPES: DetailType[] = ["problem", "method", "key_results", "why_it_matters"];

function isDetailType(type: SummaryType): type is DetailType {
  return (DETAIL_TYPES as SummaryType[]).includes(type);
}

interface SummarizeOptions {
  title: string;
  abstract: string;
  type?: SummaryType;
  detail?: boolean;
}

const SHORT_FORMAT_RULES = `Formatting rules: write exactly ONE short, punchy sentence (max ~16 words). Do not use markdown headers (#), do not use bullet or numbered lists, and do not repeat the title. Do not use bold formatting here.`;

const DETAIL_FORMAT_RULES = `Formatting rules: break your answer into 3-4 short, scannable points, one per line, each no more than one sentence. Start each point with a **bolded 2-4 word label** naming what that point is about (e.g. "**Core idea:** ..."), followed by a colon-like pause then the explanation. Do not use markdown headers (#) or dash/bullet/number characters at the start of a line — just the bolded label and a line break between points. Do not repeat the title.`;

const PROMPTS: Record<SummaryType, (title: string, abstract: string) => string> = {
  tldr: (title, abstract) => `Write a one-sentence, high-level TL;DR of this research paper that a busy reader could grasp in five seconds.

${SHORT_FORMAT_RULES}

Title: ${title}

Abstract: ${abstract}

TL;DR:`,

  problem: (title, abstract) => `Identify the specific problem or gap in existing work that this research paper addresses.

${SHORT_FORMAT_RULES}

Title: ${title}

Abstract: ${abstract}

Problem:`,

  method: (title, abstract) => `Describe the approach or method this paper uses to address that problem.

${SHORT_FORMAT_RULES}

Title: ${title}

Abstract: ${abstract}

Method:`,

  key_results: (title, abstract) => `Summarize the key results or findings this paper reports.

${SHORT_FORMAT_RULES}

Title: ${title}

Abstract: ${abstract}

Key results:`,

  why_it_matters: (title, abstract) => `Explain why this research matters — its significance or implications for the field or real-world applications.

${SHORT_FORMAT_RULES}

Title: ${title}

Abstract: ${abstract}

Why it matters:`,
};

const DETAILED_PROMPTS: Record<DetailType, (title: string, abstract: string) => string> = {
  problem: (title, abstract) => `Break down the specific problem or gap in existing work that this research paper addresses. Cover things like: what's missing today, why it's a meaningful problem, and what makes it hard.

${DETAIL_FORMAT_RULES}

Title: ${title}

Abstract: ${abstract}

Problem (detailed):`,

  method: (title, abstract) => `Break down the approach or method this paper uses. Cover things like: the core idea, the key technique that makes it work, and how it differs from prior approaches.

${DETAIL_FORMAT_RULES}

Title: ${title}

Abstract: ${abstract}

Method (detailed):`,

  key_results: (title, abstract) => `Break down the key results or findings this paper reports, using concrete numbers or comparisons from the abstract wherever available.

${DETAIL_FORMAT_RULES}

Title: ${title}

Abstract: ${abstract}

Key results (detailed):`,

  why_it_matters: (title, abstract) => `Break down why this research matters. Cover things like: who benefits, what it enables, and its broader significance for the field.

${DETAIL_FORMAT_RULES}

Title: ${title}

Abstract: ${abstract}

Why it matters (detailed):`,
};

async function callOpenAI(
  apiKey: string,
  prompt: string
): Promise<string> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a helpful research assistant that explains academic papers clearly and concisely.",
        },
        { role: "user", content: prompt },
      ],
      max_tokens: 1000,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `OpenAI API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || "No response generated.";
}

async function callAnthropic(
  apiKey: string,
  prompt: string
): Promise<string> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
      system: "You are a helpful research assistant that explains academic papers clearly and concisely.",
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `Anthropic API error: ${response.status}`);
  }

  const data = await response.json();
  return data.content[0]?.text || "No response generated.";
}

export async function summarizePaper(
  options: SummarizeOptions
): Promise<string> {
  const config = getStoredConfig();
  
  if (!config) {
    throw new Error("No API key configured. Please add your API key in Settings.");
  }

  const promptType = options.type || "tldr";
  const prompt =
    options.detail && isDetailType(promptType)
      ? DETAILED_PROMPTS[promptType](options.title, options.abstract)
      : PROMPTS[promptType](options.title, options.abstract);

  if (config.provider === "anthropic") {
    return callAnthropic(config.apiKey, prompt);
  } else {
    return callOpenAI(config.apiKey, prompt);
  }
}
