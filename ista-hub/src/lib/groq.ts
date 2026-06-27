import Groq from "groq-sdk";

let client: Groq | null = null;

export function getGroq(): Groq | null {
  if (!client) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return null;
    }
    client = new Groq({ apiKey });
  }
  return client;
}

export function isGroqConfigured(): boolean {
  return !!process.env.GROQ_API_KEY;
}

export const AI_MODEL = process.env.GROQ_AI_MODEL || "llama-3.3-70b-versatile";
export const MAX_TOKENS = 1024;
export const TEMPERATURE = 0.7;
