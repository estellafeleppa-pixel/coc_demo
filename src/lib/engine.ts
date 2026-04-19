import type {
  CheckDifficulty,
  ClueDef,
  DiceRoll,
  RunState,
  SkillId,
  TurnResult,
  VoiceMoment,
} from "@/lib/types";
import { AMOM_CLUE_BY_ID, AMOM_SCENE_BY_ID, AMOM_SCENES } from "@/lib/scenario/amom";

function now() {
  return Date.now();
}

function id(prefix: string) {
  const bytes = new Uint8Array(8);
  globalThis.crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${prefix}_${hex}`;
}

export function createNewRun(): RunState {
  const runId = id("run");
  const startSceneId = AMOM_SCENES[0]?.sceneId ?? "S1_ARCHIVES";
  const createdAt = now();

  return {
    runId,
    createdAt,
    updatedAt: createdAt,
    scenarioId: "amom",
    currentSceneId: startSceneId,
    discoveredClues: [],
    sheet: {
      name: "调查员",
      skills: {
        spotHidden: 55,
        libraryUse: 60,
        psychology: 45,
        persuade: 40,
        fastTalk: 35,
        listen: 50,
        navigate: 40,
        survival: 30,
        occult: 25,
      },
      hp: 10,
      hpMax: 10,
      san: 55,
      sanMax: 99,
    },
    summary: "你即将踏上一次被删节的远征。",
    log: [
      {
        id: id("evt"),
        ts: createdAt,
        role: "system",
        text: "新存档已创建。",
      },
      {
        id: id("evt"),
        ts: createdAt + 1,
        role: "gm",
        text: AMOM_SCENE_BY_ID[startSceneId]?.publicIntro ?? "……",
        meta: { keyMoment: "scene_enter" },
      },
    ],
  };
}

function difficultyToThreshold(target: number, difficulty: CheckDifficulty) {
  switch (difficulty) {
    case "easy":
      return Math.min(99, Math.floor(target * 2));
    case "regular":
      return target;
    case "hard":
      return Math.floor(target / 2);
    case "extreme":
      return Math.floor(target / 5);
  }
}

export function rollD100(target: number, difficulty: CheckDifficulty): DiceRoll {
  const d100 = Math.floor(Math.random() * 100) + 1; // 1..100
  const threshold = difficultyToThreshold(target, difficulty);
  const success = d100 <= threshold;

  let degree: DiceRoll["degree"] = "fail";
  if (d100 === 1) degree = "critical";
  else if (d100 === 100) degree = "fumble";
  else if (!success) degree = "fail";
  else if (d100 <= Math.floor(target / 5)) degree = "extreme";
  else if (d100 <= Math.floor(target / 2)) degree = "hard";
  else degree = "success";

  return { d100, target, difficulty, success, degree };
}

function parsePlayerIntent(text: string): { category: "search" | "talk" | "move" | "analyze" | "observe" | "other"; hint?: string } {
  const t = text.trim().toLowerCase();
  if (!t) return { category: "other" };

  const has = (...xs: string[]) => xs.some((x) => t.includes(x));

  if (has("查看", "检查", "搜", "翻", "找", "寻找", "search", "look")) return { category: "search" };
  if (has("问", "询问", "交谈", "说服", "套话", "talk", "ask")) return { category: "talk" };
  if (has("去", "前往", "出发", "进入", "离开", "move", "go")) return { category: "move" };
  if (has("分析", "对照", "推理", "整理", "analyze")) return { category: "analyze" };
  if (has("聆听", "听", "观察", "observe", "listen")) return { category: "observe" };
  return { category: "other" };
}

function chooseSuggestedActions(sceneId: string): Array<{ id: string; label: string }> {
  const scene = AMOM_SCENE_BY_ID[sceneId];
  const a = scene?.interactiveAnchors ?? [];
  const pick = (i: number) => a[i] ?? "整理思路";
  return [
    { id: "act_1", label: `查看：${pick(0)}` },
    { id: "act_2", label: `调查：${pick(1)}` },
    { id: "act_3", label: `询问/尝试：${pick(2)}` },
  ];
}

function canRevealClue(run: RunState, clue: ClueDef): { ok: boolean; reason?: string; proposedCheck?: { skill: SkillId; difficulty: CheckDifficulty; reason: string } } {
  if (clue.once && run.discoveredClues.includes(clue.clueId)) return { ok: false, reason: "已获得" };
  const scene = AMOM_SCENE_BY_ID[run.currentSceneId];
  if (!scene?.cluePool.includes(clue.clueId)) return { ok: false, reason: "当前场景不可获得" };

  const req = clue.requirements;
  if (req.type === "none") return { ok: true };
  if (req.type === "requiresClues") {
    const missing = req.requiresClues.filter((c) => !run.discoveredClues.includes(c));
    return missing.length ? { ok: false, reason: `缺少线索：${missing.join(", ")}` } : { ok: true };
  }
  if (req.type === "check") {
    return {
      ok: true,
      proposedCheck: { skill: req.skill, difficulty: req.difficulty, reason: `获得线索「${clue.name}」` },
    };
  }
  if (req.type === "and") {
    for (const r of req.allOf) {
      if (r.type === "requiresClues") {
        const missing = r.requiresClues.filter((c) => !run.discoveredClues.includes(c));
        if (missing.length) return { ok: false, reason: `缺少线索：${missing.join(", ")}` };
      } else if (r.type === "check") {
        return {
          ok: true,
          proposedCheck: { skill: r.skill, difficulty: r.difficulty, reason: `获得线索「${clue.name}」` },
        };
      }
    }
    return { ok: true };
  }
  return { ok: false, reason: "未知条件" };
}

function findNextSceneIfAny(run: RunState): { toSceneId: string; reason: string } | null {
  const scene = AMOM_SCENE_BY_ID[run.currentSceneId];
  const leave = scene?.gates.leave ?? {};

  for (const [toSceneId, gate] of Object.entries(leave)) {
    if (gate.type === "none") return { toSceneId, reason: "你准备继续前进。" };
    if (gate.type === "clues") {
      const missing = gate.requiresClues.filter((c) => !run.discoveredClues.includes(c));
      if (!missing.length) return { toSceneId, reason: "你已掌握足够线索，可以继续推进。" };
    }
    if (gate.type === "check") {
      // check-based gates are allowed, but will be offered as a suggestion rather than auto-transition
      return { toSceneId, reason: "你可以尝试一次关键检定，决定是否进入下一步。" };
    }
    if (gate.type === "either") {
      const ok = gate.anyOf.some((g) => {
        if (g.type === "clues") return g.requiresClues.every((c) => run.discoveredClues.includes(c));
        return true; // check path exists
      });
      if (ok) return { toSceneId, reason: "你看见了一条前行的路，但它并不安全。" };
    }
  }
  return null;
}

function getVoiceMomentForClue(sceneId: string, clueId: string): VoiceMoment | undefined {
  const scene = AMOM_SCENE_BY_ID[sceneId];
  return scene?.voiceMoments.find((m) => m.trigger === "clue_reveal" && m.clueId === clueId);
}

function getVoiceMomentOnEnter(sceneId: string): VoiceMoment | undefined {
  const scene = AMOM_SCENE_BY_ID[sceneId];
  return scene?.voiceMoments.find((m) => m.trigger === "scene_enter");
}

function getVoiceMomentSan(sceneId: string, sanDeltaAbs: number): VoiceMoment | undefined {
  const scene = AMOM_SCENE_BY_ID[sceneId];
  const candidates = scene?.voiceMoments.filter((m) => m.trigger === "san_loss" && typeof m.sanThreshold === "number") ?? [];
  return candidates.find((m) => sanDeltaAbs >= (m.sanThreshold ?? Infinity));
}

function applySanImpact(run: RunState, clue: ClueDef): number {
  // For MVP we keep it deterministic & light:
  // - if clue has sanImpact, apply -1 on reveal (representing "0/1" average sting)
  // You can later implement full SAN expressions.
  if (!clue.sanImpact) return 0;
  const delta = -1;
  run.sheet.san = Math.max(0, run.sheet.san + delta);
  return delta;
}

function narrate(
  run: RunState,
  playerText: string,
  ctx: {
    revealed?: ClueDef;
    dice?: DiceRoll;
    transitionedTo?: string;
    refused?: string;
  },
): string {
  const scene = AMOM_SCENE_BY_ID[run.currentSceneId];
  const prefix = `【${scene?.title ?? "场景"}】`;

  if (ctx.refused) {
    return `${prefix}\n${ctx.refused}\n\n你可以试着围绕这些线索展开：${(scene?.interactiveAnchors ?? []).slice(0, 3).join("、")}。`;
  }

  const intent = parsePlayerIntent(playerText);
  const lines: string[] = [];
  lines.push(prefix);

  if (ctx.revealed) {
    lines.push(`你得到了一条线索：**${ctx.revealed.name}**。`);
    lines.push(ctx.revealed.revealText);
  } else if (ctx.dice) {
    const r = ctx.dice;
    const outcome = r.success ? `成功（${r.degree}）` : `失败（${r.degree}）`;
    lines.push(`检定结果：${outcome}（D100=${r.d100} / 目标=${r.target}）`);
    if (r.success) {
      lines.push("你的动作在风声与噪音里落到实处，某些细节终于被你抓住。");
    } else {
      lines.push("你只摸到一层表象——像冰面下的黑影，故意不让你看清。");
    }
  } else if (ctx.transitionedTo) {
    const next = AMOM_SCENE_BY_ID[ctx.transitionedTo];
    lines.push("你做出决定，继续前进。");
    lines.push("");
    lines.push(next?.publicIntro ?? "……");
  } else {
    // generic response
    switch (intent.category) {
      case "search":
        lines.push("你开始更系统地调查。这里的每一处细节都像被刻意放置：既足够显眼，又足够让人误解。");
        break;
      case "talk":
        lines.push("你试图从他人的话语中挖出真相。某些停顿比回答更诚实。");
        break;
      case "move":
        lines.push("你把注意力从眼前移向更远处。越往前，世界越像被删节过。");
        break;
      case "analyze":
        lines.push("你把已有信息摆在一起，试图让它们说出同一个故事。但故事总会在关键处沉默。");
        break;
      case "observe":
        lines.push("你屏住呼吸观察周围。风声、机械声、甚至自己的心跳，都可能是“提示”。");
        break;
      default:
        lines.push("你继续推进自己的判断。此地的规则与你习惯的世界略有偏差。");
        break;
    }
    const next = findNextSceneIfAny(run);
    if (next) lines.push(`\n（提示）你似乎可以考虑：前往下一步「${AMOM_SCENE_BY_ID[next.toSceneId]?.title ?? next.toSceneId}」。`);
  }

  return lines.join("\n");
}

function maybeRefuse(playerText: string): string | null {
  // Soft guardrails for “free input” demo.
  const t = playerText.toLowerCase();
  const hard = ["叫军队", "报警", "核弹", "召唤", "魔法瞬移", "开挂", "穿越"];
  if (hard.some((k) => t.includes(k))) {
    return "你的想法很直接，但在极地与远征体系里，它无法及时生效：通讯被干扰、决策链条漫长，而风暴会把一切拖慢。更现实的做法，是在你仍有选择时把证据、路线与人的状态掌握在自己手里。";
  }
  return null;
}

export function applyTurn(run: RunState, playerText: string): TurnResult {
  const updatedAt = now();
  run.updatedAt = updatedAt;

  run.log.push({ id: id("evt"), ts: updatedAt, role: "player", text: playerText });

  const refusal = maybeRefuse(playerText);
  if (refusal) {
    const gmText = narrate(run, playerText, { refused: refusal });
    run.log.push({ id: id("evt"), ts: updatedAt + 1, role: "gm", text: gmText });
    return {
      run,
      gmText,
      suggestedActions: chooseSuggestedActions(run.currentSceneId),
      bgmTag: AMOM_SCENE_BY_ID[run.currentSceneId]?.bgmTag ?? "base",
      revealedClues: [],
      keyMoment: { type: "none" },
    };
  }

  // 1) attempt to reveal a clue if player is searching / asking
  const scene = AMOM_SCENE_BY_ID[run.currentSceneId];
  const undiscovered = (scene?.cluePool ?? [])
    .filter((cid) => !run.discoveredClues.includes(cid))
    .map((cid) => AMOM_CLUE_BY_ID[cid])
    .filter(Boolean);

  // Heuristic: if player text mentions an anchor keyword, pick a clue.
  const t = playerText.trim();
  const anchorHit = (scene?.interactiveAnchors ?? []).some((a) => t.includes(a));
  let revealed: ClueDef | undefined;
  let dice: DiceRoll | undefined;
  let sanDelta: number | undefined;
  let keyMoment: TurnResult["keyMoment"] = { type: "none" };

  if (undiscovered.length && (anchorHit || parsePlayerIntent(playerText).category === "search")) {
    const candidate = undiscovered[0];
    const check = canRevealClue(run, candidate);
    if (!check.ok) {
      // fall through to generic narration
    } else if (check.proposedCheck) {
      const skillVal = run.sheet.skills[check.proposedCheck.skill];
      dice = rollD100(skillVal, check.proposedCheck.difficulty);
      if (dice.success) {
        revealed = candidate;
      }
    } else {
      revealed = candidate;
    }
  }

  if (revealed) {
    run.discoveredClues.push(revealed.clueId);
    sanDelta = applySanImpact(run, revealed);
    const vm = getVoiceMomentForClue(run.currentSceneId, revealed.clueId);
    if (vm) keyMoment = { type: "clue_reveal", ttsText: vm.ttsText };

    if (!keyMoment.ttsText && typeof sanDelta === "number" && sanDelta < 0) {
      const sanVm = getVoiceMomentSan(run.currentSceneId, Math.abs(sanDelta));
      if (sanVm) keyMoment = { type: "san_loss", ttsText: sanVm.ttsText };
    }
  }

  // 2) auto-transition if player indicates moving AND gate satisfied
  let transitionedTo: string | undefined;
  if (parsePlayerIntent(playerText).category === "move") {
    const next = findNextSceneIfAny(run);
    if (next) {
      // only auto if clue-gated or none; check-gated will be left as suggestion
      const gate = scene?.gates.leave?.[next.toSceneId];
      const canAuto =
        !gate ||
        gate.type === "none" ||
        gate.type === "clues" ||
        (gate.type === "either" &&
          gate.anyOf.some((g) => g.type === "clues" && g.requiresClues.every((c) => run.discoveredClues.includes(c))));
      if (canAuto) {
        run.currentSceneId = next.toSceneId;
        transitionedTo = next.toSceneId;
        const enterVm = getVoiceMomentOnEnter(run.currentSceneId);
        if (enterVm) keyMoment = { type: "scene_enter", ttsText: enterVm.ttsText };
      }
    }
  }

  // 3) special key moments in ending scene
  if (run.currentSceneId === "S8_CONTACT_ENDING" && keyMoment.type === "none") {
    const vm = AMOM_SCENE_BY_ID["S8_CONTACT_ENDING"]?.voiceMoments.find((m) => m.trigger === "first_contact");
    if (vm) keyMoment = { type: "first_contact", ttsText: vm.ttsText };
  }

  const gmText = narrate(run, playerText, { revealed, dice, transitionedTo });
  run.log.push({
    id: id("evt"),
    ts: updatedAt + 1,
    role: "gm",
    text: gmText,
    meta: { dice, revealedClueId: revealed?.clueId, transitionedTo, keyMoment },
  });

  return {
    run,
    gmText,
    suggestedActions: chooseSuggestedActions(run.currentSceneId),
    bgmTag: AMOM_SCENE_BY_ID[run.currentSceneId]?.bgmTag ?? "base",
    revealedClues: revealed ? [revealed] : [],
    dice,
    sanDelta,
    keyMoment,
  };
}

