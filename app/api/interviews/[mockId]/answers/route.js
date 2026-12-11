import { NextResponse } from "next/server";
import { requireUserEmail } from "@/lib/auth";
import { getAnswers } from "@/lib/queries";

export const runtime = "nodejs";

export async function GET(_request, { params }) {
  const email = await requireUserEmail();
  if (!email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ answers: await getAnswers(params.mockId, email) });
}
