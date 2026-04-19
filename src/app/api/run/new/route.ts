import { NextResponse } from "next/server";
import { createNewRun } from "@/lib/engine";
import { saveRun } from "@/lib/storage";

export async function POST() {
  const run = createNewRun();
  await saveRun(run);
  return NextResponse.json({ runId: run.runId, run });
}

