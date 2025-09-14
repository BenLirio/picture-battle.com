import { GoogleGenerativeAI } from "@google/generative-ai";

let _gemini: GoogleGenerativeAI | undefined;

export function gemini(): GoogleGenerativeAI {
  if (!_gemini) {
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      throw new Error("Missing GOOGLE_API_KEY environment variable");
    }
    _gemini = new GoogleGenerativeAI(apiKey);
  }
  return _gemini;
}
