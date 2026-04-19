## COC 单人跑团网页端 DEMO（疯狂的山脉风格）

这是一个可直接运行的网页端单人跑团体验 DEMO：

- **交互**：自由输入 + 主持回应 + 3 条建议行动按钮
- **剧本**：写死的 8 场景 / 12 线索（“疯狂的山脉”氛围）
- **规则**：调查向技能 + 基础 D100 检定（检定由后端裁决）
- **旁白**：关键时刻触发（使用浏览器内置 `speechSynthesis`，无需额外密钥）
- **存档**：本地文件持久化到 `.data/`（每个 run 一个 JSON）

后续你可以在此基础上替换成真实的 LLM/TTS（接口位点已清晰：`src/lib/engine.ts` 的叙事与 keyMoment 输出）。

## Getting Started

安装依赖并启动开发服务器：

```bash
npm run dev
```

浏览器打开 `http://localhost:3000`。

点击页面右上角 **“新建存档”**，然后在输入框里尝试：

- `查看 旧报剪辑`
- `翻阅 删节的远征报告`
- `前往 下一步`

## 目录速览

- `src/lib/scenario/amom.ts`: 写死剧本（场景/线索/关键旁白时刻）
- `src/lib/engine.ts`: 跑团引擎（回合推进、检定、线索发放、旁白触发）
- `src/app/api/run/new/route.ts`: 新建存档
- `src/app/api/run/[runId]/turn/route.ts`: 提交回合
- `src/lib/storage.ts`: `.data/` 存档读写

## 注意

- `.data/` 是本地持久化目录；如果你部署到无状态平台（如 Vercel），需要改成数据库/对象存储。

## 部署建议（可选）

- DEMO 先本地跑最简单。
- 若要线上部署：把 `src/lib/storage.ts` 换成 PostgreSQL/Supabase，并将 TTS 改为服务端生成 + 对象存储。
