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

interface SummarizeOptions {
  title: string;
  abstract: string;
  type?: "summary" | "key_insights" | "eli5";
}

const PROMPTS = {
  summary: (title: string, abstract: string) => `Summarize this research paper in 2-3 concise paragraphs. Focus on the main contribution, methodology, and key findings.

Title: ${title}

Abstract: ${abstract}

Provide a clear, accessible summary:`,

  key_insights: (title: string, abstract: string) => `Extract the key insights from this research paper as bullet points.

Title: ${title}

Abstract: ${abstract}

List 4-6 key insights:`,

  eli5: (title: string, abstract: string) => `Explain this research paper in simple terms that a non-expert could understand. Avoid jargon.

Title: ${title}

Abstract: ${abstract}

Simple explanation:`,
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
      model: "claude-3-haiku-20240307",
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

  const promptType = options.type || "summary";
  const prompt = PROMPTS[promptType](options.title, options.abstract);

  if (config.provider === "anthropic") {
    return callAnthropic(config.apiKey, prompt);
  } else {
    return callOpenAI(config.apiKey, prompt);
  }
}
