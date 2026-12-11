import { NextResponse } from "next/server";
import { requireUserEmail } from "@/lib/auth";
import { getInterview, saveAnswer } from "@/lib/queries";

export const runtime = "nodejs";

export async function POST(request) {
  const email = await requireUserEmail();
  if (!email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  try {
    const { mockId, question, correctAns, userAns, feedback, rating } = await request.json();
    if (!mockId || !question || !correctAns || !userAns || typeof feedback !== "string" || !Number.isInteger(rating) || rating < 0 || rating > 10) {
      return NextResponse.json({ message: "Invalid answer payload" }, { status: 400 });
    }
    if (!await getInterview(mockId, email)) return NextResponse.json({ message: "Interview not found" }, { status: 404 });
    await saveAnswer({ mockId, question, correctAns, userAns, feedback, rating, userEmail: email });
    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("Save answer error:", error);
    return NextResponse.json({ message: "Unable to save answer" }, { status: 500 });
  }
}
