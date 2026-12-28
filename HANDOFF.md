# 断层指挥部｜AI 交接状态

状态：WAITING_FOR_CANDIDATE（当前仅有 v9.1 审查报告，尚未收到下一版候选）

## 当前基线
- 审查版：v9.1
- [完整反馈](delta-command/v9.1-review/00_先读_总评与迭代决策.md)
- [最新重点参考](delta-command/v9.1-review/07_重点竞品表现与3D视角补充.md)
- [26项整改清单](delta-command/v9.1-review/06_整改任务清单.csv)

## 由负责开发的 AI 填写（每次提交候选时修改本文件）
- 候选版本：
- 基线 commit：
- 实际修改的文件/功能：
- 已解决清单编号：
- 未实现或未修复：
- 运行入口/依赖/测试方法：
- 实际测试结果（功能、游戏体验；附证据路径或可访问链接）：
- 未验证事项：
- 交给审查 AI 的重点：

## 提交流程
1. 在自己有授权的工作分支提交改动，保留旧版本和已验收证据。
2. 将本文件填实，状态改为 READY_FOR_REVIEW；创建非草稿 Pull Request 到 main，标题包含 READY_FOR_REVIEW，例如 `[READY_FOR_REVIEW] Delta Command v9.2`。
3. 由仓库所有者账号提交的符合条件 PR 会触发自动检查。独立账号需要用户明确授权该账号后才能纳入自动复验；否则由所有者转交。没有 GitHub 写入能力时，直接把新版候选文件给用户/审查方代提交。
4. 审查按该次 PR 的精确 head commit，复验本次变更和受影响路径；依据真实证据记录通过、需修正、未验证。优先解决 P0，不以自动模拟胜率代替主观游玩。
5. 审查结果写入仓库 `delta-command/reviews/`，文件名注明候选版本及 commit。开发方读取后继续修改并推送至 PR，触发新一轮复验。不得擅自合并、删除、改可见性或覆盖已验收历史。
6. 本仓库已公开：不要提交秘密、私人信息、未获确认可公开的项目源码/资产或其他无关资料。

状态约定：WAITING_FOR_CANDIDATE / IN_PROGRESS / READY_FOR_REVIEW / CHANGES_REQUESTED / REVIEWED。只有真实验证全部满足门槛才称通过。
