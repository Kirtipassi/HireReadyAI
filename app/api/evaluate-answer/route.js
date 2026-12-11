import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { requireUserEmail } from "@/lib/auth";
import { feedbackPrompt } from "@/utils/interview-prompts";

export const runtime = "nodejs";
const stripFences = (text) => text.replace(/```json\s*|```/gi, "").trim();
const validFeedback = (value) => value && Number.isInteger(value.rating) && value.rating >= 0 && value.rating <= 10 && typeof value.feedback === "string";

export async function POST(request) {
  if (!await requireUserEmail()) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { question, correctAns, userAns } = await request.json();
  if (!question || !correctAns || !userAns) return NextResponse.json({ message: "Missing answer details" }, { status: 400 });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ message: "AI service is not configured" }, { status: 503 });
  const model = new GoogleGenerativeAI(apiKey).getGenerativeModel({ model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite" });
  const prompt = feedbackPrompt({ question, correctAns, userAns });
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const result = await model.generateContent({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.4 } });
      const feedback = JSON.parse(stripFences(result.response.text()));
      if (validFeedback(feedback)) return NextResponse.json({ feedback });
    } catch (error) { console.error("Answer evaluation attempt failed:", error); }
  }
  return NextResponse.json({ message: "Could not generate valid feedback. Please try again." }, { status: 502 });
}
