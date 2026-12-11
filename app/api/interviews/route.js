import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { requireUserEmail } from "@/lib/auth";
import { createInterview, listInterviews } from "@/lib/queries";

export const runtime = "nodejs";

export async function GET() {
  try {
    const email = await requireUserEmail();
    if (!email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ interviews: await listInterviews(email) });
  } catch (error) {
    console.error("List interviews error:", error);
    return NextResponse.json({ message: "Unable to load interviews. Check the database configuration." }, { status: 500 });
  }
}

export async function POST(request) {
  const email = await requireUserEmail();
  if (!email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  try {
    const { jsonMockResp, jobPosition, jobDesc, jobExperience } = await request.json();
    if (!jsonMockResp || !jobPosition || !jobDesc || jobExperience === undefined) {
      return NextResponse.json({ message: "Missing interview details" }, { status: 400 });
    }
    const interview = await createInterview({ mockId: uuidv4(), jsonMockResp: JSON.stringify(jsonMockResp), jobPosition, jobDesc, jobExperience: String(jobExperience), createdBy: email });
    return NextResponse.json(interview, { status: 201 });
  } catch (error) {
    console.error("Create interview error:", error);
    return NextResponse.json({ message: "Unable to create interview" }, { status: 500 });
  }
}
