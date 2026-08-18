import { ChatOpenAI } from "@langchain/openai";

export function createLLM() {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("Missing OPENROUTER_API_KEY in .env.local");
  }

  return new ChatOpenAI({
    model: "meta-llama/llama-3.3-70b-instruct",
    apiKey,
    configuration: {
      baseURL: "https://openrouter.ai/api/v1",
    },
  });
}
