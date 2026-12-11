import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { requireUserEmail } from "@/lib/auth";

export const runtime = "nodejs";
const stripFences = (text) => text.replace(/```json\s*|```/gi, "").trim();
const validQuestions = (value) => Array.isArray(value) && value.length === 5 && value.every((item) => item && typeof item.question === "string" && typeof item.answer === "string");

export async function POST(request) {
  if (!await requireUserEmail()) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const { jobPosition, jobDescription, jobExperience } = await request.json();
  if (!jobPosition || !jobDescription || jobExperience === undefined) return NextResponse.json({ message: "Missing interview details" }, { status: 400 });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ message: "AI service is not configured" }, { status: 503 });
  const model = new GoogleGenerativeAI(apiKey).getGenerativeModel({ model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite" });
  const prompt = `Job position: ${jobPosition}\nJob description/tech stack: ${jobDescription}\nYears of experience: ${jobExperience}\nGenerate exactly 5 interview questions and ideal answers. Return only a JSON array of objects with string fields question and answer.`;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const result = await model.generateContent({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.7 } });
      const questions = JSON.parse(stripFences(result.response.text()));
      if (validQuestions(questions)) return NextResponse.json({ questions });
    } catch (error) { console.error("Question generation attempt failed:", error); }
  }
  return NextResponse.json({ message: "Could not generate valid interview questions. Please try again." }, { status: 502 });
}
