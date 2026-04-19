export type SkillId =
  | "spotHidden"
  | "libraryUse"
  | "psychology"
  | "persuade"
  | "fastTalk"
  | "listen"
  | "navigate"
  | "survival"
  | "occult";

export type CheckDifficulty = "easy" | "regular" | "hard" | "extreme";

export type BgmTag = "base" | "tension" | "dread" | "revelation" | "end";

export type SceneType = "hub" | "investigation" | "travel" | "revelation" | "end";

export type ClueKind =
  | "document"
  | "photo"
  | "artifact"
  | "testimony"
  | "observation"
  | "memory";

export type VoiceTrigger =
  | "scene_enter"
  | "clue_reveal"
  | "san_loss"
  | "first_contact"
  | "ending";

export type SanLossExpr = "0/1" | "1/1d3" | "1d2/1d6" | "1d3/1d10";

export type SceneGate =
  | { type: "none" }
  | { type: "clues"; requiresClues: string[] }
  | { type: "check"; skill: SkillId; difficulty: CheckDifficulty }
  | {
      type: "either";
      anyOf: Array<{ type: "clues"; requiresClues: string[] } | { type: "check"; skill: SkillId; difficulty: CheckDifficulty }>;
    };

export type VoiceMoment = {
  id: string;
  trigger: VoiceTrigger;
  clueId?: string;
  sanThreshold?: number;
  ttsText: string;
};

export type SceneDef = {
  sceneId: string;
  title: string;
  type: SceneType;
  publicIntro: string;
  interactiveAnchors: string[];
  cluePool: string[];
  gates: {
    /** gate to enter THIS scene from anywhere */
    enter?: SceneGate;
    /** optional gate to leave THIS scene to the next */
    leave?: Record<string, SceneGate>;
  };
  bgmTag: BgmTag;
  voiceMoments: VoiceMoment[];
};

export type ClueRequirement =
  | { type: "none" }
  | { type: "requiresClues"; requiresClues: string[] }
  | { type: "check"; skill: SkillId; difficulty: CheckDifficulty }
  | {
      type: "and";
      allOf: Array<
        | { type: "requiresClues"; requiresClues: string[] }
        | { type: "check"; skill: SkillId; difficulty: CheckDifficulty }
      >;
    };

export type ClueDef = {
  clueId: string;
  name: string;
  kind: ClueKind;
  sceneId: string;
  revealText: string;
  gmNotes: string;
  requirements: ClueRequirement;
  once: boolean;
  tags: string[];
  sanImpact?: { lossOnReveal: SanLossExpr };
};

export type CharacterSheet = {
  name: string;
  /** 0-99 typical COC skill scale */
  skills: Record<SkillId, number>;
  hp: number;
  hpMax: number;
  san: number;
  sanMax: number;
};

export type DiceRoll = {
  d100: number;
  target: number;
  difficulty: CheckDifficulty;
  success: boolean;
  degree: "fumble" | "fail" | "success" | "hard" | "extreme" | "critical";
};

export type EventLogEntry = {
  id: string;
  ts: number;
  role: "player" | "gm" | "system";
  text: string;
  meta?: Record<string, unknown>;
};

export type RunState = {
  runId: string;
  createdAt: number;
  updatedAt: number;
  scenarioId: "amom";
  currentSceneId: string;
  discoveredClues: string[];
  sheet: CharacterSheet;
  summary: string;
  log: EventLogEntry[];
};

export type TurnResult = {
  run: RunState;
  gmText: string;
  suggestedActions: Array<{ id: string; label: string }>;
  bgmTag: BgmTag;
  revealedClues: ClueDef[];
  dice?: DiceRoll;
  sanDelta?: number;
  keyMoment?: { type: VoiceTrigger | "none"; ttsText?: string };
};

