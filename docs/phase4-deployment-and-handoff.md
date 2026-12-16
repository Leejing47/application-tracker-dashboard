# 阶段四部署与验收交接

更新时间：2026-12-16

## 当前基线

- PR #6 已合入 `main`，merge commit：`ef54413`；修复提交：`ea77f0c`。
- PR #7（部署配置与文档，head `8be518f`）经成员 B 复审 Approve（review `6372994975`）后合并：merge commit `bc7ff726a6796743748d04b2d1b794a1bf966b96`（短 SHA `bc7ff72`，合并时间 2026-12-16T14:19:21Z）。
- PR #8（B 审查记录、个人报告与测试矩阵）已合并：merge commit `9376f35`。
- GitHub Pages 已由成员 A 启用（**Settings → Pages → Build and deployment → Source = GitHub Actions**），首次部署 Actions run `49818048407`（2026-12-16T14:19:23Z–14:21:18Z）的 build 与 deploy 全部 `success`；deployment id `8602464694`。
- 实际线上地址：<https://leejing47.github.io/application-tracker-dashboard/>（HTTP 200，`dist/index.html` 资源前缀 `/application-tracker-dashboard/assets/`）。
- 阶段四 B 负责的线上流程二无痕验收已完成，并补充核验流程一线上路径；项目文档、测试矩阵、个人材料已统合定稿。

## 首次启用 Pages 的操作步骤（已完成）

1. 确认部署 PR #7 合并到 `main`，包含 `.github/workflows/deploy-pages.yml`、`vite.config.ts` 与文档更新。
2. 打开 GitHub 仓库 `Leejing47/application-tracker-dashboard`，进入 **Settings → Pages**。
3. 在 **Build and deployment** 中把 **Source** 设为 **GitHub Actions**。
4. 打开仓库 **Actions**，等待 **Build and deploy to GitHub Pages** 在 `main`（`bc7ff72`）上完成；本次结果为 `success`。
5. 打开 <https://leejing47.github.io/application-tracker-dashboard/>，确认页面不是 404，标题和看板可见。
6. 查看部署产物资源前缀为 `/application-tracker-dashboard/assets/`，说明 Vite `base` 子路径配置生效。
7. 记录部署 commit、Actions run 链接、时间、实际 URL 与验收结果到本文件、README 与 `docs/project-document.md`。

## 验收记录

| 项目 | 结果 |
| --- | --- |
| Pages 实际 URL | <https://leejing47.github.io/application-tracker-dashboard/>（HTTP 200） |
| 部署 commit / Actions run | `bc7ff72`（`bc7ff726a6796743748d04b2d1b794a1bf966b96`）/ [run 49818048407](https://github.com/Leejing47/application-tracker-dashboard/actions/runs/49818048407)，2026-12-16T14:19:23Z–14:21:18Z，build 与 deploy 均 `success` |
| A 交付确认 | 成员 A 已启用 Pages 并完成首次部署，交付 PR #7 经 B 复审 Approve 后合并 `bc7ff72` |
| B 流程二无痕验收 | **通过**：2026-12-16 使用全新 Chromium 浏览器上下文（等价无痕窗口）、1280×900 视口执行 9 步，控制台错误 0 条、页面异常 0 条；记录见 `docs/evidence/online-flow2/acceptance-log.json` 与截图 01–11 |
| 流程一线上补充核验 | **通过**：B 在同一线上环境执行 8 步（新增校验保留输入 → 创建成功 → 看板统计同步 → 更新状态 → 刷新持久化 → 恢复演示数据），控制台错误 0 条、页面异常 0 条；记录见 `docs/evidence/online-flow2/flow1-log.json` 与截图 12–19 |
| 证据文件 | `docs/evidence/online-flow2/`（19 张 PNG、`acceptance-log.json`、`flow1-log.json`）；`docs/reviews/pr-7-review-b.md`；`docs/evidence/phase4-test-matrix.md` 第 5 节 |

## B 线上流程二复测记录

2026-12-16，成员 B 使用全新 Chromium 浏览器上下文（无本地存储，等价无痕窗口），在 1280×900 视口访问 <https://leejing47.github.io/application-tracker-dashboard/> 执行流程二，全部通过：

1. 打开线上 URL：看板加载出 7 条演示记录与 7 种状态统计，无控制台阻塞错误；
2. 设置页开启“模拟接口失败”，出现开启提示；
3. 编辑远山网络记录的备注并保存失败，出现明确错误文案“模拟接口失败，请检查网络后重试 已保留你填写的内容”，备注输入保留且出现“重试保存”按钮；
4. 到设置页关闭模拟接口失败，出现关闭提示；
5. 返回该记录，编辑草稿恢复；重新提交成功，出现“投递记录已更新”并展示新修改的备注；
6. 将状态更新为“面试”，成功反馈后状态徽标更新；
7. 返回看板，列表显示“面试”，面试统计同步变为 2；
8. 刷新页面后列表、统计与备注全部保留；
9. 在设置页恢复演示数据：恢复为 7 条原始记录，远山网络回到“已投递”，模拟失败开关处于关闭状态。

## 阶段四材料请求（已完成）

成员 B 已提交 `docs/individual/B-phase4-materials.md` 与 `docs/reports/personal-report-b.md`，内容经本人核对定稿，并已统合入 `docs/project-document.md` 第 6、7 章；第 4/5 章核对、测试证据、AI 协作记录、个人反思与线上验收结果均可在上述文件与 `docs/evidence/` 中追溯。
