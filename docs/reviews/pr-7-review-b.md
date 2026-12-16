# PR #7 评审记录（成员 B -> 成员 A）

- 评审对象：`feat/phase4-deployment-docs` → `main`（PR #7：GitHub Pages 部署流水线、部署交接文档、ADR-005、项目文档第 2/3/6/7/8 章、成员 A 个人报告）
- 提交范围：初审 `be00e13`；修复后 head `8be518fa2d88754d85b66a3994ed273d6bae3a46`（`60c541f docs: prepare phase four deployment and handoff`、`8be518f docs: align phase four matrix after PR 8`，rebase 到 `9376f35`）；合并提交 `bc7ff72`
- 评审人：成员 B（`cyk666666-source`）
- 日期：2026-12-16
- 结论：初审 **Request changes（要求修改）** → A 在 `8be518f` 修复后 B 复审 **Approve（通过）** → PR #7 合并 `bc7ff72` 并成功部署 GitHub Pages（run `49818048407`）。
- GitHub 初审：`CHANGES_REQUESTED`，review id `6370471459`（<https://github.com/Leejing47/application-tracker-dashboard/pull/7#pullrequestreview-6370471459>，关联提交 `be00e13`）
- GitHub 复审：`APPROVED`，review id `6372994975`（<https://github.com/Leejing47/application-tracker-dashboard/pull/7#pullrequestreview-6372994975>，关联提交 `8be518f`）
- 审查方式：成员 B 本地隔离检出 PR #7 head（初审 `be00e13`、复审 `8be518f`，未修改 A 分支），按统一环境执行全套质量命令、分别验证本地与 GitHub Pages 两种构建产物；使用 AI 编程助手（TraeCode）辅助阅读 workflow、`vite.config.ts` 与文档 diff，以下命令结果与文件行号均由本人实际执行核对。第 1–4 节为初审记录，复审结果与合并部署见第 6 节。

## 1. 复测环境与结果

环境：Windows / **Node v22.22.2**（`.nvmrc`）/ npm 10.9.7 / Vitest 5.1.2 + jsdom + Testing Library / Playwright 1.66.0 + Chromium 160.0.8195.19

| 检查项 | 命令 | 结果 |
| --- | --- | --- |
| 格式 | `npm run format:check` | 通过（`All matched files use Prettier code style!`） |
| Lint | `npm run lint` | 通过（退出码 0） |
| 类型 | `npm run typecheck` | 通过（退出码 0） |
| 单测 | `npm test` | 通过：10 个测试文件、49 条用例（48.90s） |
| E2E | `npm run test:e2e` | **11 passed**（14.3s，0 failed / 0 flaky） |
| 本地构建 | `npm run build` | 通过；`dist/index.html` 引用 `/assets/index-Dgk54Eu3.js`、`/assets/index-DSzacZsx.css`（css 16.50 kB / js 258.19 kB，gzip 80.72 kB） |
| Pages 构建 | `GITHUB_PAGES=true npm run build` | 通过；`dist/index.html` 引用 `/application-tracker-dashboard/assets/index-Dgk54Eu3.js` 与 `/application-tracker-dashboard/assets/index-DSzacZsx.css`，子路径前缀正确 |

说明：上述单测/E2E 计时为 B 本机实际输出；与本文档第 3 条中 A 文档所写计时不同，见第 3 节。

## 2. [阻断] `docs/project-document.md` 第 4 章标题重复出现

位置：PR #7 head 的 `docs/project-document.md:148`、`docs/project-document.md:150`

```text
L148: ## 第 4 章 工程协作与代码质量
L150: ## 第 4 章 工程协作与代码质量
```

复现方式：

```powershell
git show be00e13:docs/project-document.md | Select-String -Pattern '^## 第 4 章'
```

结果返回两行相同标题。原因是新增第 2、3 章时把原第 4 章标题与新增内容一起带入了一次，合并后会出现两个连续的第 4 章标题，目录与最终提交文档不一致。请删除重复的一行。

## 3. [阻断] PR #7 与 PR #8 同文件冲突，文档需约定合并顺序并以 B 的最终证据为准

位置：`docs/project-document.md`（4.6、4.7、5.2–5.8、封面）、`docs/evidence/phase4-test-matrix.md`（U-47~U-49、E-10、E-11、1.1 分布、第 4 节）

PR #7（`be00e13`）与 B 的文档 PR #8（`docs/pr-6-review-b`，提交 `546ee45`）都基于 `ef54413` 修改了上述两个文件，且都新增了 U-47~U-49、E-10、E-11 与 PR #6 合并后的数字，直接合并会产生多处冲突并可能出现重复行。差异对比：

| 项目 | PR #7 版本 | PR #8 / B 在 `main` 上的实测版本 |
| --- | --- | --- |
| 4.6 AI 审查记录 | 仅保留“AI 协作留痕与采纳判断”占位，把 B 的 ACU 放到待补 | 已写入 PR #1、PR #6 两次 AI 辅助审查记录与采纳/拒绝理由（含 review id `6365746191`、`6368703807`） |
| 4.7 协同待办 | 写“A 提供了第 2、3、8 章和部署配置……” | 已记录 #4/#5/#6 合并与 B 已更新证据、后续 A 交付项 |
| 测试计时 | `project-document.md:240`、`:273` 写“Vitest 49 个用例耗时 4.76s，Playwright 11 条耗时 7.8s” | B 在 Node 22.22.2 下实测 `npm test` 48.90–49.93s、`npm run test:e2e` 14.3–15.0s，并以该输出更新矩阵与 5.5 |
| 5.8 清单 | `project-document.md:295` 仍为待补项列表 | 已勾选 PR #6 复测/合并与两次 AI 审查记录，保留线上验收与截图待办 |

处理建议：

1. 先合并 PR #8，再让 PR #7 `rebase origin/main`；或两边约定同一顺序，由后合并的一方解决冲突。
2. 解决冲突时，`docs/evidence/phase4-test-matrix.md`、`docs/project-document.md` 的 4.6/5.x 以 PR #8 的最终版本为基线，保留 PR #7 新增的第 2、3、6、7、8 章与部署配置说明；不要用 PR #7 的单版本覆盖 B 已核对的审查记录与证据。
3. 统一测试计时：要么采用 B 在最终 `main` 上实际运行的可复现输出，要么在最终文档中删去计时，只保留文件数/用例数/通过与 0 flaky，不要保留两套互相矛盾的计时。
4. PR #7 的 4.6 需要把 B 的 AI 协作材料（见 `docs/individual/B-phase4-materials.md`）并入第 6 章，而不是停留在“待 B 补充”占位。

## 4. [非阻断] 部署配置与文档核对结果

已确认无问题的部分：

- `vite.config.ts:8` 仅在 `process.env.GITHUB_PAGES === 'true'` 时使用 `/application-tracker-dashboard/`，本地构建与开发仍为根路径；已在两种构建下核对 `dist/index.html` 的资源路径，符合仓库子路径部署与 hash 路由。
- `.github/workflows/deploy-pages.yml`：`on.push.branches: [main]` 与 `workflow_dispatch`、`actions/setup-node@v4` 使用 `node-version-file: .nvmrc`、`npm ci` 后依次执行 format/lint/typecheck/test/Playwright/Pages 构建、`upload-pages-artifact@v3` 与 `deploy-pages@v4`；`build` 继承顶层 `contents: read`，`deploy` 单独声明 `pages: write` 与 `id-token: write`，权限最小化且正确。
- PR #7 未改动 `src/`、`e2e/`、依赖或共享契约；PR #6 合入后的 49 单测 / 11 E2E 基线保持通过。
- `README.md`、`docs/phase4-deployment-and-handoff.md`、`ADR-005` 的 Online 地址、首次启用 Pages 的 Settings → Pages → Source 设为 GitHub Actions 的步骤与当前实际一致；上线后需补真实 URL 与验收记录。

建议（不阻断）：

- 部署 job 目前依赖仓库已在 Settings → Pages 选择 GitHub Actions；交接文档已写明该手工前置步骤，若希望部署更自愈，可在 deploy job 前加 `actions/configure-pages@v5`，但当前配置可用。
- 合并后请及时把 `README.md` 的“在线演示”占位替换为线上 URL。

## 5. 修复跟踪

- [x] 成员 A 删除 `docs/project-document.md` 重复的第 4 章标题（`8be518f` 中仅保留 1 个 `## 第 4 章 工程协作与代码质量`）
- [x] 先合并 PR #8（`9376f35`），A 将 PR #7 rebase 到 `9376f35` 并解决文档冲突；4.6 审查记录、4.7 B 内容、U-47~U-49/E-10~E-11 与 B 侧材料均保留，测试计时统一为 B 实测口径
- [x] 成员 B 在 PR #7 修复后复审并在 GitHub 更新评审结论（`APPROVED`，review id `6372994975`）
- [x] 合并后由 A 在仓库 Settings → Pages 启用 GitHub Actions 并触发部署（run `49818048407` 成功），B 执行线上流程二无痕验收（9 步全部通过，证据 `docs/evidence/online-flow2/`）

## 6. 复审与最终结论

- 复审提交：`8be518fa2d88754d85b66a3994ed273d6bae3a46`（rebase 到 `9376f35` 后的 PR #7 head，共 2 个提交）
- 复审环境：Windows / **Node v22.22.2**（`.nvmrc`）/ npm 10.9.7 / Vitest 5.1.2 / Playwright 1.66.0 + Chromium 160.0.8195.19

| 检查项 | 命令 | 结果 |
| --- | --- | --- |
| 格式 | `npm run format:check` | 通过 |
| Lint | `npm run lint` | 通过 |
| 类型 | `npm run typecheck` | 通过 |
| 单测 | `npm test` | 通过：10 个测试文件、49 条用例（58.55s） |
| E2E | `npm run test:e2e` | **11 passed**（14.7s，0 failed / 0 flaky） |
| 本地构建 | `npm run build` | 通过（`dist` css 16.50 kB / js 258.19 kB，gzip js 80.72 kB） |
| Pages 构建 | `GITHUB_PAGES=true npm run build` | 通过；`dist/index.html` 资源前缀 `/application-tracker-dashboard/assets/` |

初审阻断项逐条核对：

1. 第 4 章标题：`8be518f` 的 `docs/project-document.md` 仅 1 个 `## 第 4 章 工程协作与代码质量`，重复已消除。
2. 文档冲突与保留项：`docs/evidence/phase4-test-matrix.md` 保留 U-47~U-49、E-10/E-11 并更新末句说明；`docs/project-document.md` 4.6 保留 PR #1/#6 两次 AI 审查记录与 review id，4.7 保留 B 内容并更新状态；`docs/individual/B-phase4-materials.md`、`docs/reports/personal-report-b.md`、`docs/reviews/pr-7-review-b.md` 等 B 材料保留。
3. 测试计时：第 5.2、5.5 节统一为 B 实测口径（`ef54413` 基线 49.93s / 15.0s，PR #7 复审 58.55s / 14.7s），不再出现 `4.76s/7.8s`。
4. 部署配置：`vite.config.ts` 仅在 `GITHUB_PAGES=true` 时切换 `/application-tracker-dashboard/`；`.github/workflows/deploy-pages.yml` 权限与步骤符合 Pages 要求。

非阻断提醒（合并后收尾，不阻挡合并，均已在最终统合文档中处理）：

- 第 6/7 章当时以引用 `docs/individual/B-phase4-materials.md` 占位，已由 B 在最终统合文档把两条 ACU 与个人反思正式并入正文并定稿。
- 封面线上地址、README 在线演示、工作稿/待补/提交版前清理标记，已在 Pages 部署并完成线上无痕验收后回填、清理。

最终结论：复审通过并 `Approve`（review `6372994975`）。PR #7 已合并 `bc7ff72`；A 启用 Pages 后首次部署 Actions run `49818048407`（build 与 deploy 均 `success`）发布到 <https://leejing47.github.io/application-tracker-dashboard/>；B 在全新浏览器上下文完成线上流程二无痕验收（9 步全部通过、控制台错误 0 条），并补充核验流程一线上路径（8 步全部通过），证据见 `docs/evidence/online-flow2/` 与 `docs/phase4-deployment-and-handoff.md`。
