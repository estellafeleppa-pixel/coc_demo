"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { RunState, TurnResult } from "@/lib/types";
import { AMOM_CLUE_BY_ID, AMOM_SCENE_BY_ID } from "@/lib/scenario/amom";

type Msg = { id: string; role: "player" | "gm" | "system"; text: string; ts: number };

function speak(text: string) {
  if (typeof window === "undefined") return;
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1;
  u.pitch = 0.9;
  u.lang = "zh-CN";
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

export default function Home() {
  const [run, setRun] = useState<RunState | null>(null);
  const [runId, setRunId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggested, setSuggested] = useState<Array<{ id: string; label: string }>>([]);
  const endRef = useRef<HTMLDivElement | null>(null);

  const scene = useMemo(() => (run ? AMOM_SCENE_BY_ID[run.currentSceneId] : null), [run]);
  const messages: Msg[] = useMemo(() => {
    if (!run) return [];
    return run.log.map((e) => ({ id: e.id, role: e.role, text: e.text, ts: e.ts }));
  }, [run]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading]);

  async function newRun() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/run/new", { method: "POST" });
      const json = (await res.json()) as { runId: string; run: RunState };
      setRunId(json.runId);
      setRun(json.run);
      const anchors = AMOM_SCENE_BY_ID[json.run.currentSceneId]?.interactiveAnchors ?? [];
      setSuggested([
        { id: "act_1", label: `查看：${anchors[0] ?? "周围环境"}` },
        { id: "act_2", label: `调查：${anchors[1] ?? "手头资料"}` },
        { id: "act_3", label: `前往：下一步` },
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create run");
    } finally {
      setLoading(false);
    }
  }

  async function send(text: string) {
    if (!runId || !run) return;
    const trimmed = text.trim();
    if (!trimmed) return;
    setError(null);
    setLoading(true);
    setInput("");
    try {
      const res = await fetch(`/api/run/${encodeURIComponent(runId)}/turn`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });
      const json = (await res.json()) as TurnResult & { error?: string };
      if (!res.ok) throw new Error(json.error || "Turn failed");
      setRun(json.run);
      setSuggested(json.suggestedActions ?? []);
      if (json.keyMoment?.ttsText) speak(json.keyMoment.ttsText);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Turn failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-full flex flex-col bg-zinc-950 text-zinc-100">
      <header className="border-b border-white/10 bg-black/30">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-sm text-zinc-300">COC 单人跑团 DEMO</div>
            <div className="truncate text-lg font-semibold">疯狂的山脉 · 文字 + 关键时刻旁白</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={newRun}
              disabled={loading}
              className="rounded-lg bg-white/10 px-3 py-2 text-sm hover:bg-white/15 disabled:opacity-50"
            >
              新建存档
            </button>
            <button
              onClick={() => window.speechSynthesis?.cancel()}
              className="rounded-lg bg-white/5 px-3 py-2 text-sm hover:bg-white/10"
              title="停止旁白"
            >
              停止旁白
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        <section className="rounded-xl border border-white/10 bg-black/30 overflow-hidden flex flex-col min-h-[70vh]">
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs text-zinc-400">当前场景</div>
              <div className="truncate font-medium">{scene?.title ?? "—"}</div>
            </div>
            <div className="text-xs text-zinc-400">BGM：{scene?.bgmTag ?? "—"}</div>
          </div>

          <div className="flex-1 overflow-auto px-4 py-4 space-y-4">
            {!run ? (
              <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-sm text-zinc-200">
                <div className="font-medium">开始体验</div>
                <div className="mt-2 text-zinc-300">
                  点击右上角「新建存档」。你可以自由输入；系统会给 3 条建议行动作为引导。
                </div>
              </div>
            ) : null}

            {messages.map((m) => (
              <div key={m.id} className={m.role === "player" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={[
                    "max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-6 whitespace-pre-wrap",
                    m.role === "player"
                      ? "bg-emerald-500/15 border border-emerald-400/20"
                      : m.role === "gm"
                        ? "bg-white/5 border border-white/10"
                        : "bg-yellow-500/10 border border-yellow-400/20",
                  ].join(" ")}
                >
                  <div className="text-xs opacity-70 mb-1">
                    {m.role === "player" ? "你" : m.role === "gm" ? "主持" : "系统"}
                  </div>
                  <div>{m.text}</div>
                </div>
              </div>
            ))}

            {loading ? <div className="text-xs text-zinc-400">主持思考中……</div> : null}
            <div ref={endRef} />
          </div>

          <div className="border-t border-white/10 p-3">
            {error ? (
              <div className="mb-2 rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                {error}
              </div>
            ) : null}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send(input);
              }}
              className="flex gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={!run || loading}
                placeholder={!run ? "先新建存档……" : "自由输入你的行动（例如：查看电台 / 翻阅报告 / 前往下一处）"}
                className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none focus:border-white/25 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!run || loading}
                className="rounded-lg bg-white/10 px-4 py-2 text-sm hover:bg-white/15 disabled:opacity-50"
              >
                发送
              </button>
            </form>

            {run ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {suggested.slice(0, 3).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      const text = a.label.replace(/^.+：/, "").trim();
                      const cmd = a.label.startsWith("前往") ? `前往 ${text}` : text;
                      void send(cmd);
                    }}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs hover:bg-white/10 disabled:opacity-60"
                    title="点击直接发送"
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <div className="text-sm font-semibold">角色状态</div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-white/5 border border-white/10 p-3">
                <div className="text-xs text-zinc-400">HP</div>
                <div className="mt-1 font-medium">{run ? `${run.sheet.hp}/${run.sheet.hpMax}` : "—"}</div>
              </div>
              <div className="rounded-lg bg-white/5 border border-white/10 p-3">
                <div className="text-xs text-zinc-400">SAN</div>
                <div className="mt-1 font-medium">{run ? `${run.sheet.san}/${run.sheet.sanMax}` : "—"}</div>
              </div>
            </div>
            <div className="mt-4 text-xs text-zinc-400">
              DEMO 只实现调查向技能与基础 D100 检定；旁白在关键时刻触发（浏览器语音）。
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-semibold">线索</div>
              <div className="text-xs text-zinc-400">{run ? `${run.discoveredClues.length} 条` : "—"}</div>
            </div>
            <div className="mt-3 space-y-2">
              {!run ? (
                <div className="text-sm text-zinc-300">新建存档后，这里会出现你获得的线索卡。</div>
              ) : run.discoveredClues.length === 0 ? (
                <div className="text-sm text-zinc-300">尚未获得线索。试试“查看/检查/搜寻”。</div>
              ) : (
                run.discoveredClues.map((cid) => (
                  <div key={cid} className="rounded-lg bg-white/5 border border-white/10 p-3">
                    <div className="text-sm font-medium">{AMOM_CLUE_BY_ID[cid]?.name ?? cid}</div>
                    <div className="mt-1 whitespace-pre-wrap text-xs text-zinc-300">
                      {AMOM_CLUE_BY_ID[cid]?.revealText ?? "已记录到存档。"}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </main>

      <footer className="border-t border-white/10 bg-black/30">
        <div className="mx-auto max-w-6xl px-4 py-4 text-xs text-zinc-400">
          提示：在输入里写「前往 / 出发 / 进入 / 离开」更容易触发场景推进；写「查看 / 搜索 / 翻阅」更容易触发线索。
        </div>
      </footer>
    </div>
  );
}
