## COC 单人跑团网页端 DEMO（疯狂的山脉风格）

这是一个可直接运行的网页端单人跑团体验 DEMO：

- **交互**：自由输入 + 主持回应 + 3 条建议行动按钮
- **剧本**：写死的 8 场景 / 12 线索（“疯狂的山脉”氛围）
- **规则**：调查向技能 + 基础 D100 检定（引擎在浏览器内运行）
- **旁白**：关键时刻触发（使用浏览器内置 `speechSynthesis`，无需额外密钥）
- **存档**：**浏览器 `localStorage`**（适合 Vercel 等无服务器部署；换浏览器/清缓存会丢档）
- **配图**：`public/bg/` 场景背景、`public/clues/` 线索图（支持 `*.jpg` / `*.jpg.jpg` 等命名）

旧的 `src/app/api/*` + `src/lib/storage.ts`（写 `.data/`）仍保留作参考，**线上主流程已不再依赖**（Vercel 上写盘不可靠）。

## Getting Started

```bash
npm install
npm run dev
```

浏览器打开 `http://localhost:3000`，点击 **「新建存档」**。

## 目录速览

- `src/lib/scenario/amom.ts`: 写死剧本（场景/线索/关键旁白时刻）
- `src/lib/engine.ts`: 跑团引擎（回合推进、检定、线索发放、旁白触发）
- `src/lib/assetUrls.ts`: 背景/线索图片路径候选（多扩展名回退）
- `src/app/page.tsx`: 主界面（客户端引擎 + localStorage + 背景与线索弹窗）
- `src/app/api/run/*`、`src/lib/storage.ts`: 本地开发可参考的服务端存档（可选）

## Vercel 部署

1. 将仓库连接到 Vercel，使用默认 Next.js 构建即可。
2. 部署后游戏逻辑与存档均在访客浏览器内完成，无需服务端数据库即可试玩。
3. 若需跨设备存档，后续可接 Supabase/Neon 等替换 `localStorage`。
