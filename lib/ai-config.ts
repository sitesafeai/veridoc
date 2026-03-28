import OpenAI from "openai";

/**
 * Groq: free tier at https://console.groq.com (OpenAI-compatible API).
 * Set GROQ_API_KEY — no OpenAI billing required.
 *
 * Alternatively set OPENAI_API_KEY (and optional OPENAI_BASE_URL for OpenRouter, etc.).
 *
 * Priority: GROQ_API_KEY first, then OPENAI_API_KEY.
 */
export function getOpenAICompatibleClient(): OpenAI | null {
  const groq = process.env.GROQ_API_KEY?.trim();
  if (groq) {
    return new OpenAI({
      apiKey: groq,
      baseURL: "https://api.groq.com/openai/v1",
    });
  }

  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    const base = process.env.OPENAI_BASE_URL?.trim();
    return new OpenAI({
      apiKey: openaiKey,
      ...(base ? { baseURL: base } : {}),
    });
  }

  return null;
}

export function getChatModel(): string {
  if (process.env.GROQ_API_KEY?.trim()) {
    return process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile";
  }
  return process.env.OPENAI_MODEL ?? "gpt-4o-mini";
}

export function hasAiCredentials(): boolean {
  return Boolean(
    process.env.GROQ_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim(),
  );
}
