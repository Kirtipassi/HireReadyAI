import { NextResponse } from "next/server";
import { requireUserEmail } from "@/lib/auth";
import { deleteInterview, getInterview } from "@/lib/queries";

export const runtime = "nodejs";

export async function GET(_request, { params }) {
  const email = await requireUserEmail();
  if (!email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const interview = await getInterview(params.mockId, email);
  if (!interview) return NextResponse.json({ message: "Interview not found" }, { status: 404 });
  return NextResponse.json({ interview });
}

export async function DELETE(_request, { params }) {
  const email = await requireUserEmail();
  if (!email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const deleted = await deleteInterview(params.mockId, email);
  return deleted ? NextResponse.json({ deleted: true }) : NextResponse.json({ message: "Interview not found" }, { status: 404 });
}
