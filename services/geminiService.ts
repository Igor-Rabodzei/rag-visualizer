
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
// Initialize Gemini Client
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const EMBEDDING_MODEL = "gemini-embedding-001";
export const EMBEDDING_DIM = 768;
export const DEFAULT_CHAT_MODEL = "gemini-2.5-flash";

/**
 * Generate embeddings for a list of texts.
 * text-embedding-004 was shut down, so this uses gemini-embedding-001.
 * The SDK calls batchEmbedContents and returns `embeddings`, not `embedding`.
 */
export const getEmbeddings = async (
  texts: string[],
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY" = "RETRIEVAL_DOCUMENT",
): Promise<number[][]> => {
  if (!ai) {
    console.warn("No API Key found. Returning mock embeddings.");
    return mockEmbeddings(texts.length);
  }

  try {
    const result = await ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: texts,
      config: {
        outputDimensionality: EMBEDDING_DIM,
        taskType,
      },
    });

    const vectors = (result.embeddings ?? []).map((item) => item.values);
    if (vectors.length !== texts.length || vectors.some((values) => !values?.length)) {
      throw new Error("Embedding response did not match the input texts.");
    }
    return vectors as number[][];
  } catch (error) {
    console.error("Embedding Error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    throw new Error(`Failed to generate embeddings: ${message}`);
  }
};

/**
 * Generate a single text response.
 */
export const generateResponse = async (prompt: string): Promise<string> => {
  if (!ai) {
     return "API Key missing. Cannot generate response.";
  }

  try {
    const response = await ai.models.generateContent({
      model: DEFAULT_CHAT_MODEL,
      contents: prompt,
    });
    return response.text || "No response generated.";
  } catch (error) {
    console.error("Generation Error:", error);
    return `Error generating response: ${(error as Error).message}`;
  }
};

/**
 * Count tokens in a text string.
 * Uses API if available, otherwise a rough character-based heuristic.
 */
export const countTokens = async (text: string): Promise<number> => {
    if (!ai) {
        // Heuristic: ~4 characters per token is a common approximation for English
        return Math.ceil(text.length / 4);
    }

    try {
        const response = await ai.models.countTokens({
            model: DEFAULT_CHAT_MODEL,
            contents: text,
        });
        return response.totalTokens || Math.ceil(text.length / 4);
    } catch (error) {
        console.warn("Token counting failed, using heuristic", error);
        return Math.ceil(text.length / 4);
    }
}


// --- MOCK FALLBACKS ---
const mockEmbeddings = (count: number): number[][] => {
    return Array.from({ length: count }, () => 
        Array.from({ length: EMBEDDING_DIM }, () => Math.random() * 2 - 1)
    );
};
