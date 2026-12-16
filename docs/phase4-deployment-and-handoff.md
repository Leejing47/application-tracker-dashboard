# 阶段四部署与验收交接

更新时间：2026-12-16

## 当前基线

- PR #6 已合入 `main`，merge commit：`ef54413`；PR 修复提交：`ea77f0c`。
- 阶段三代码合并项完成。阶段四部署配置在 `feat/phase4-deployment-docs`，须经 PR 审查并合入 `main` 后才会触发 GitHub Pages 发布。
- Pages 地址预期为 <https://leejing47.github.io/application-tracker-dashboard/>；在 Actions 显示部署成功、浏览器实际可访问前，此地址仍是预期值。
- PR #4、#5、#6 已合并。项目文档第 2、3、8 章已由 A 起草；第 6、7 章中个人材料由 A、B 各自提供。

## A 首次启用 Pages 的操作

1. 等待本分支部署配置 PR 合并到 `main`。合并前确认 PR 文件包含 `.github/workflows/deploy-pages.yml`、`vite.config.ts` 和文档更新。
2. 打开 GitHub 仓库 `Leejing47/application-tracker-dashboard`，进入 **Settings → Pages**。
3. 在 **Build and deployment** 中把 **Source** 设为 **GitHub Actions**。若仓库组织策略禁止 Pages，记录设置页提示并告知 B，不要声称部署完成。
4. 打开仓库 **Actions**，找到 **Build and deploy to GitHub Pages**。等待 `main` 对应运行完成；若失败，保存失败步骤日志，修复后再运行。
5. Actions 成功后打开预期地址 <https://leejing47.github.io/application-tracker-dashboard/>，确认页面不是 404，标题和看板可见。
6. 用无痕窗口再打开该地址；在看板新增一条可识别的临时记录、搜索到它、进入详情更新状态、返回列表核对统计；刷新页面确认该浏览器内数据仍保留。完成后清理临时记录或恢复演示数据，并保存截图/录屏证据。
7. 记录部署 commit、Actions run 链接、UTC/本地时间、浏览器版本、实际 URL、无痕访问与刷新结果，更新 README、`docs/project-document.md` 和本文件。若站点 URL 与预期不同，以 GitHub Pages 页面实际给出的 URL 为准。

## B 线上流程二复测

部署完成后请成员 B 使用无痕窗口，从线上站点执行流程二：开启模拟失败 → 编辑记录并提交失败 → 确认错误提示和输入保留 → 到设置页关闭故障开关 → 返回详情恢复并重试 → 更新状态 → 回看板确认状态与统计一致 → 刷新确认数据仍在。

B 请回传线上 URL、浏览器、执行时间、每一步结果、失败截图/日志（若失败）、最终临时数据清理情况，并补进项目报告和测试证据。不要把本地 Playwright 结果当作线上复测证据。

## 给 B 的书面材料请求

请以 Markdown 返回，内容基于你本人实际工作记录：

1. **第 4 章核对**：确认 PR #4/#5/#6 的分工与 review 描述；补充你实际做过的交叉审查、采纳/拒绝意见和可定位的 PR/commit。
2. **第 5 章证据核对**：在 Node `22.22.2` 下复测合并后的 `main`，回传 Node/npm 版本、短 SHA、命令及结果；更新后的单测/E2E 数量；失败与修复记录。不要沿用旧的 46/9 统计。若暂时无法复测，明确标记未执行。
3. **AI 协作与 ADR（第 6 章）**：提供 2–3 条本人真实 ACU，分别写任务情境、使用工具/模型（仅写可核实信息）、Prompt 摘要或原文、AI 建议、本人判断、采纳/修改/拒绝内容、验证证据；核对 B 负责的 ADR 决策理由。
4. **个人反思（第 7 章）**：写本人遇到的问题、定位过程、方案选择、验证和可迁移经验。
5. **个人项目报告**：独立说明负责模块、关键实现、AI 协作判断、测试/缺陷修复和反思；不要复制团队报告中的通用描述。
6. **线上验收**：部署后完成上方流程二并提交结果。

建议文件名：`B-phase4-materials.md`，另附个人报告文件；若截图大于 GitHub 限制，放在仓库 `docs/evidence/` 并在 Markdown 里引用相对路径。

## 验收记录（部署后填写）

| 项目 | 结果 |
| --- | --- |
| Pages 实际 URL | 待部署 |
| 部署 commit / Actions run | 待部署 |
| A 无痕访问、流程一及刷新 | 待验收 |
| B 无痕访问、流程二及刷新 | 待验收 |
| 证据文件 | 待保存 |
