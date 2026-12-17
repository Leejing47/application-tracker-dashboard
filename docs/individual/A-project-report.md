# 成员 A 个人项目报告

> 说明：本报告记录本人实际承担的工作、AI 协作与验证证据；涉及部署与线上验收的结果均以仓库提交、GitHub Actions 记录和成员 B 的线上验收证据为准（2026-12-16 定稿）。

## 1. 本人负责的工作

我负责项目需求和数据/API 契约、路由与共享数据刷新、投递看板/列表/统计、搜索筛选、个人偏好和演示数据管理、Node/生产构建与部署配置，并牵头流程一。阶段三看板功能与偏好修复通过 PR #6 合并到 `main`（merge commit `ef54413`，修复提交 `ea77f0c`）。阶段四我补充项目文档第 2、3、8 章，完成 GitHub Pages 部署流水线、ADR-005、部署交接文档和本报告；PR #7 经成员 B 初审要求修改后，我在统一 Node 22.22.2 环境下复核并修复（`8be518f`），复审通过后合并 `bc7ff72`。随后我在仓库 Settings → Pages 将 Source 设为 GitHub Actions，首次部署 run `49818048407` 的 build 与 deploy 均成功（deployment id `8602464694`），线上地址为 <https://leejing47.github.io/application-tracker-dashboard/>，并交由成员 B 完成线上无痕验收。PR #9、#10 随后归档双方线上证据和最终部署记录。

## 2. 关键实现与协作

看板围绕统一的 `Application` 数据模型展示记录和阶段统计，并支持关键词、状态筛选、排序、密度与待办高亮偏好。页面通过 Mock API 读写数据，操作成功后刷新共享数据，避免列表、详情与统计各自维护副本。路由使用 hash，使静态托管不依赖服务器端路径重写。第一版通过 localStorage 演示持久化，因此数据属于当前浏览器，不提供跨设备同步。

协作采用 feature 分支与 PR。PR #6 经过成员 B 的变更请求后，A 根据评审修复偏好编辑/异步刷新竞态并补了端到端回归，再由 B 复测和重新审查后合入。阶段四 PR #7 经成员 B 初审指出文档第 4 章标题重复、与文档 PR #8 同文件冲突以及测试计时与实测不一致，我 rebase 到 `9376f35` 后修复文档与矩阵（`60c541f`、`8be518f`），B 隔离检出复测通过并复审 Approve（review `6372994975`），PR #7 合并为 `bc7ff72` 并完成 Pages 部署；成员 B 随后在线上完成流程二 9 步与补充流程一 8 步无痕验收，结果全部通过。

## 3. AI 协作使用记录（ACU）

工具/模型：Codex（GPT-6）。下列“Prompt 摘要”是根据实际任务概述，不是逐字提示词。每项均附 PR、commit 和真实执行结果，不以建议本身替代验证证据。

### ACU-A1：分析和修复偏好编辑竞态

- **任务情境：** B 对 PR #6 提出修改要求，涉及看板偏好编辑与异步刷新期间的值一致性；错误可能表现为输入框值与持久化偏好不一致。
- **Prompt 摘要：** 依据评审说明检查代码并修复问题；要求给出可复现验证，并确保修复已提交到 PR 分支。
- **AI 参与：** 协助定位 `src/App.tsx` 中偏好草稿、刷新回调和失焦保存之间的竞态，建议在保存事件中使用当前输入值、避免无关刷新并增加回归断言。
- **本人判断：** 不能只依赖单次人工操作或快照；需核对保存后的 UI 与 localStorage，并连续编辑多次验证是否稳定。我接受适用的代码/测试建议，检查它没有改变路由、API 契约或数据格式。
- **验证证据：** 修复提交 `ea77f0c`；`e2e/board-preferences.spec.ts` 增加连续保存断言。PR 合并后基线为 `ef54413`，阶段三交接记录与 `docs/evidence/phase4-test-matrix.md` 列出 Node 22.22.2 下 49 个单测、11 条 E2E 和偏好 E2E 重复 8 次 16/16 通过；相关复测记录见 `docs/reviews/pr-6-review-b.md`。
- **反思：** 异步读写下需要明确“最新用户输入”优先级，并用重复执行的浏览器路径验证状态一致性。

### ACU-A2：设计 GitHub Pages 的项目子路径构建

- **任务情境：** 项目要提供可访问的静态演示地址；Vite 项目部署到 GitHub Pages 仓库站点时，静态资源要使用仓库子路径。
- **Prompt 摘要：** 为现有 Vite 单页应用设计 Pages 部署流程，兼顾本地根路径、锁定 Node 版本、构建检查和静态资源路径，并说明首次启用步骤。
- **AI 参与：** 协助提出基于 Actions 将 `dist/` 发布到 Pages、只在 Pages 构建时设置 Vite `base` 的配置，并整理仓库设置与验收步骤。
- **本人判断：** 保留现有 hash 路由，不引入服务端重写依赖；本地构建仍保持 `/`。加入子路径配置和部署工作流，并把首次开启 Pages 作为仓库管理员的明确步骤；部署成功前不把预期地址写成已上线，部署完成后回填实际 URL 并交成员 B 无痕验收。
- **验证证据：** `.github/workflows/deploy-pages.yml`、`vite.config.ts`、ADR-005 和部署文档。合并后首次运行 Actions run `49818048407`（`main` @ `bc7ff72`）build 与 deploy 均成功（deployment id `8602464694`），线上地址 <https://leejing47.github.io/application-tracker-dashboard/> 可访问，`dist` 资源前缀为 `/application-tracker-dashboard/assets/`；成员 B 线上无痕验收流程二 9 步、补充流程一 8 步全部通过且 0 控制台错误，截图与日志见 `docs/evidence/online-flow2/`。
- **反思：** 生产主机的路径规则必须在配置静态资源时一并考虑；本地 build 成功不能证明远端 Pages 已发布。

### ACU-A3：核对团队文档与仓库版本是否一致

- **任务情境：** 阶段四文档仍把 PR #4 标成开放、测试数量记为 46/9，并称 PR #6 还在修复，和当前仓库状态不一致。
- **Prompt 摘要：** 检查当前仓库和文档，判断阶段三是否完成；若可以进入阶段四，更新 A 负责材料并说明需要 B 提供的个人内容和线上复测。
- **AI 参与：** 协助读取 Git 分支/提交与文档，指出合并表、README、测试版本和部署地址状态的过期项。
- **本人判断：** 以本地 `main` 指向的 merge commit `ef54413` 和 PR 合并记录为阶段三代码合并证据；当时保留线上验收未完成状态，不把待部署地址写成已上线，也不替 B 编造个人经历。文档中的测试数字须对应实际复测 commit，最终以 PR #7 合并后的 `main` @ `bc7ff72` 与 B 在 `8be518f` 的实测口径为准（49 单测 58.55s、11 E2E 14.7s、0 flaky）。
- **验证证据：** 本地 `git log` 可见 PR #4/#5/#6/#7 的 merge commits，最终 `main` 指向 `bc7ff72`；文档更新见 `docs/project-document.md`、README 和 `docs/phase4-deployment-and-handoff.md`。阶段四最终审查结果、Actions 部署与线上验收证据见 `docs/reviews/pr-7-review-b.md`、`docs/evidence/phase4-test-matrix.md` 与 `docs/evidence/online-flow2/`。
- **反思：** 课程文档也是交付物，PR 状态和测试数量应和可追溯的仓库/执行证据同步。

## 4. 个人反思

本项目让我认识到，前端页面共享数据的一致性不只取决于 API 是否写入成功，也取决于用户正在编辑的草稿、异步读取和刷新时机如何协调。PR #6 的评审推动我把偏好保存路径补上连续交互回归，而不是只看一次最终页面。另一个需要持续注意的问题是证据与实现版本的对应：阶段文档曾保留早期 PR 状态和旧测试数量，因此我在阶段四先核对 merge commits，再更新文档，并把线上尚未执行的步骤明确标记出来，而不是提前写成已完成。

部署完成后回填实际结果：Pages 的 Source 设置为 GitHub Actions 后首次流水线即成功完成构建与发布，静态资源子路径正确，成员 B 的线上无痕验收（流程二 9 步、补充流程一 8 步）全部通过且无控制台错误。这让我体会到本地 build 成功不能替代远端发布与线上验收，只有把 run 链接、commit、线上 URL 和验收证据留档，交付才算闭环。PR #7 初审暴露的文档标题重复与实测数字不一致也提醒我，文档改动同样需要按统一环境复核后再请求合并。

## 5. 个人工作证据索引

- PR #6：<https://github.com/Leejing47/application-tracker-dashboard/pull/6>（合并基线 `ef54413`，修复提交 `ea77f0c`）
- PR #7：<https://github.com/Leejing47/application-tracker-dashboard/pull/7>（修复 head `8be518f`，合并提交 `bc7ff72`；B 初审 review `6370471459`、复审 review `6372994975`）
- PR #8：<https://github.com/Leejing47/application-tracker-dashboard/pull/8>（B 文档补充，合并 `9376f35`）
- PR #9：<https://github.com/Leejing47/application-tracker-dashboard/pull/9>（线上验收截图/JSON 与文档统合，合并 `233929a`）
- PR #10：<https://github.com/Leejing47/application-tracker-dashboard/pull/10>（部署/线上验收汇总，合并 `3bb706a`）
- Actions 部署：<https://github.com/Leejing47/application-tracker-dashboard/actions/runs/49818048407>（build 与 deploy 均成功，deployment id `8602464694`）
- 线上地址：<https://leejing47.github.io/application-tracker-dashboard/>
- 阶段四交接与复测材料：`docs/phase4-deployment-and-handoff.md`
- 自动化矩阵与线上证据：`docs/evidence/phase4-test-matrix.md`、`docs/evidence/online-flow2/`（19 张步骤截图、`acceptance-log.json`、`flow1-log.json`）
- 审查记录：`docs/reviews/pr-6-review-b.md`、`docs/reviews/pr-7-review-b.md`
- 成员 B 阶段四材料：`docs/individual/B-phase4-materials.md`
