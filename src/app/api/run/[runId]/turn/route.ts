import { NextResponse } from "next/server";
import { applyTurn } from "@/lib/engine";
import { loadRun, saveRun } from "@/lib/storage";

export async function POST(
  _req: Request,
  context: { params: Promise<{ runId: string }> },
) {
  const { runId } = await context.params;
  const req = _req;
  const body = (await req.json().catch(() => null)) as { text?: string } | null;

  const text = (body?.text ?? "").toString();
  if (!text.trim()) return NextResponse.json({ error: "Missing text" }, { status: 400 });

  const run = await loadRun(runId);
  if (!run) return NextResponse.json({ error: "Run not found" }, { status: 404 });

  const result = applyTurn(run, text);
  await saveRun(result.run);
  return NextResponse.json(result);
}

