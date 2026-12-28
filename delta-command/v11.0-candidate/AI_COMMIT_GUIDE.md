# 《断层指挥部》 / PROJECT: DELTA COMMAND — `v11.0.0` 仓库提交说明与 AI 交接指引

> **用途**：供仓库维护者或任意接手开发的 AI 直接阅读、审核并提交至 `https://github.com/dimo-1994/-demo`。本文件包含本次变更摘要、验证结果、诚实边界与推荐 Commit/PR 文案。

---

## 1. 推荐 Git Commit Message

```text
feat(delta-command): v11.0.0 — fix P0/P1 review items, add causal recap, order vectors, reduce-motion & reproducible suite
```

## 2. 本次提交包含的文件

| 文件 | 角色 | 说明 |
| --- | --- | --- |
| `delta_command_demo.html` | 可运行单文件原型（`11.0.0-dk2-bn-polish`） | 零 DOM `SimCore` + 2D Canvas / Three.js `r128` 3D+2.5D 立牌双视图；`<title>` 与 `DATA_SCHEMA.version` 已对齐 |
| `eval_v10_suite.js` | 可复现无头测评脚本 | 10 项 P0/P1 契约断言 + 20 配对种子（`2035–2054`）× 双图 × 三画像（`PASSIVE / NEWBIE / PRO`）+ 确定性双跑校验 |
| `delta_command_ai_handoff.md` | AI 技术与设计交接总览 | 已同步至 `v11.0`，保留历史轮次记录与当前实测表 |
| `delta_autobattle_ai_dev_framework.md` | 架构 SSOT 文档 | 四层解耦与开发规范基准 |
| `AI_COMMIT_GUIDE.md` | 本文件 | 面向仓库与后续 AI 的提交说明与下一步路线图 |

## 3. 关键变更摘要（按 `06_整改任务清单` 优先级）

### P0（已修复并经程序契约验证）
1. **阵地预览/确认/取消零副作用（#01）**：引入 `deployDraft`；左键点击空阵地、切换小队/战术/朝向/`[A]` 仅更新预览草稿；点「确定布防」提交，`×`/`取消`/`Esc` 无状态变更。
2. **全队选择一致性（#02）**：`allSquadsMode`（`[0]`）下高亮全部 5 张小队卡、同步 2D 单位选中圈与目标向量；鼠标点选单队、数字键 `1–5`、`Esc`、重开 `startMatch()` 均统一退出/重置；顶栏状态徽章常驻显示 `[全队]`。
3. **右键防误触（#03）**：2D `canvas` 与 3D `cv3` 的 `pointerdown` 均严格限定 `e.button === 0`，避免右键拖拽平移或右键快移误开阵地浮层。
4. **编队预设说明对齐（#04）**：战前编队栏新增 `#preset-desc`，实时说明当前预设的角色侧重与战术意图。
5. **战后可解释复盘（#05）**：`SimCore` 新增 `st.timeline`，记录夺/丢点、敌军反扑、同步总攻等关键节点与当时票数快照；结算弹窗展示明确胜负原因、最近 3 个关键节点与针对性下局建议。
6. **版本对齐与可复现（#21/#22）**：`<title>` 与 `DATA_SCHEMA.version` 统一为 `11.0.0-dk2-bn-polish`；随包提供 `eval_v10_suite.js`。

### P1 / 体验打磨（借鉴 *Door Kickers 2* 与 *Bad North*，零改动核心规则）
- **低微操指令可读性（*Bad North*）**：选中单队或 `[0]` 全队时，2D 沙盘绘制从领队单位指向目标点的虚线指令向量，小队卡常驻短状态标签（`待命/机动/稳守/交火/救援/待同步`）。
- **高角度 3D 立体层次（*Bad North*）**：在 3D `+1` 高地平台顶部增加混凝土挡墙边缘（`hgRim`），强化高差剪影与阴影可读性。
- **战斗反馈与可访问性（*Door Kickers 2*）**：顶栏新增「震 / 稳」减少闪震开关（`reduceMotion`）；Web Audio 按音效类型限频（`sfxLast`）；无线电提示条悬停回看最近 6 条告警（`radioHistory`）；烟雾幕墙尺度和提示精修为 `r:54, ttl:11.2s`。

## 4. 可复现验证命令与最新结果

在仓库根目录执行：
```bash
node eval_v10_suite.js
```

**已验证指标（Node `v18.20.4`，`SimCore` 自 `v10.3.0` 起未改动数值）**：
- P0/P1 契约断言：10/10 `true`
- 确定性双跑（`seed=2035`）：`slice_01` `#0F38 === #0F38`（PASS）；`slice_02` `#E54E === #E54E`（PASS）
- 暂停不变性（60 步）：`PASS`（`#08BF === #08BF`）
- 20 配对种子（`2035–2054`）× 2 图 × 3 画像：
  - `slice_01_fault_ridge`: `PASSIVE` 60% / `NEWBIE` 25% / `PRO` 100%（`wedged=0, NaN=0`）
  - `slice_02_siege_alley`: `PASSIVE` 25% / `NEWBIE` 70% / `PRO` 100%（`wedged=0, NaN=0`）

## 5. 尚未验证 / 给下一个 AI 的明确边界

- **GitHub 未能直连读取**：原仓库中的 `07重点竞品补充` 本轮未读到，接手 AI 请先对照 `07` 核查是否还有新增条目。
- **待真实浏览器 / GPU / 独立玩家实测**：Three.js `r128` 实机帧率、2D/3D 滚轮切换观感、Web Audio 实际听感、以及独立真人玩家是否愿意主动再打一局 / 加愿望单，目前均为**待验证**，不可把无头测试胜率当成“好玩分”。
- **下一步优先建议**：
  1. 在真实 PC 浏览器（`1280×720` / `1920×1080`）完成 G5/G6/G7 录屏与两类独立玩家盲测；
  2. 根据盲测补充 *Door Kickers 2* 风格的多层次枪炮音效与 3D 地面掩体细节；
  3. 确认核玩复玩率达标后再评估新增地图与正式 3D 美术资产。
