import fs from "node:fs/promises";
import path from "node:path";
import type { RunState } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), ".data");

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

function runPath(runId: string) {
  return path.join(DATA_DIR, `${runId}.json`);
}

export async function saveRun(run: RunState) {
  await ensureDir();
  await fs.writeFile(runPath(run.runId), JSON.stringify(run, null, 2), "utf-8");
}

export async function loadRun(runId: string): Promise<RunState | null> {
  try {
    const raw = await fs.readFile(runPath(runId), "utf-8");
    return JSON.parse(raw) as RunState;
  } catch {
    return null;
  }
}

