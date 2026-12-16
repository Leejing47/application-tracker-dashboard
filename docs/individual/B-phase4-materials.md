# 成员 B 阶段四交付材料（已统合入项目文档第 6、7 章）

- 交付人：成员 B（`cyk666666-source`）
- 日期：2026-12-16
- 个人项目报告（完整版，30 分 5 节）：`docs/reports/personal-report-b.md`
- 说明：本文件记录 B 侧第 4/5 章核对、AI 协作与 ADR 材料、个人反思、答辩要点与线上验收结果；相关内容已由 B 本人核对定稿，并统合进 `docs/project-document.md` 第 6、7 章。

## 1. 对项目文档第 4 章（B 主笔）的核对

- 4.1 分工与文件所有权：与两人实际提交一致（A：`src/App.tsx`、`src/api/`、`src/domain/`；B：`src/components/ui/`、`src/features/applications/`、`src/styles/tokens.css`、测试与质量配置）。
- 4.2 PR 演进：PR #1 合并 `4ed1d07`（修复 `e122e81`）、#2 合并 `6d140d4`（`f4c922c`）、#3 合并 `a546391`（`a48d90b`）、#4 合并 `84619f7`（`f99f903`）、#5 合并 `21802ad`（`d9e8285`）、#6 合并 `ef54413`（`fe0514a`、`ba862e0b`、`ea77f0c`）、#7 合并 `bc7ff72`（`60c541f`、`8be518f`）、#8 合并 `9376f35`（`a0327d9`、`546ee45`、`6c13c78`、`f6f72f2`）。
- 4.5 交叉审查与缺陷闭环：PR #1 的 4 条意见（错误态设置页无法关闭失败开关、待投递 `appliedAt` 未清理、`DUPLICATE` 靠文案判断、排序下拉缺可访问名称）均由 A 在 `e122e81` 修复并经 B 复查；PR #6 的竞态 flaky 由 B 在 `ea77f0c` 后复测通过并 Approve，详见 `docs/reviews/pr-1-review-b.md`、`docs/reviews/pr-6-review-b.md`、`docs/reviews/pr-7-review-b.md`。
- 4.6 AI 辅助代码审查：PR #1、PR #6 两次记录已合入 `main`（PR #8 合并 `9376f35`）并在 PR #7 的 `docs/project-document.md` 4.6 中保留；本文件补记 PR #7 文档审查：初审 `Request changes`（review `6370471459`，标题重复/文档冲突/计时不一致）→ A 在 rebase 后的 `8be518f` 修复 → B 复审 `Approve`（review `6372994975`）。详见 `docs/reviews/pr-7-review-b.md`。
- 4.7 协同收尾：截至 2026-12-16，PR #6（`ef54413`）、PR #8（`9376f35`）、PR #7（`bc7ff72`）均已合并；PR #7 合并后 A 启用 Pages 并首次部署成功（run `49818048407`），B 已完成线上流程二无痕验收并补充流程一线上核验，最终统合文档随阶段四文档 PR 提交。

## 2. 对项目文档第 5 章（测试证据）的核对

统一环境：Windows / **Node v22.22.2**（`.nvmrc`）/ npm 10.9.7 / Vitest 5.1.2 + jsdom + Testing Library / Playwright 1.66.0 + Chromium 160.0.8195.19。

| 对象 | 命令 | B 实测结果（可复现） |
| --- | --- | --- |
| `main` @ `ef54413`（PR #6 合并后） | `npm run format:check` / `lint` / `typecheck` | 全部通过 |
| 同上 | `npm test` | 10 个测试文件、49 条用例通过（49.93s） |
| 同上 | `npm run test:e2e` | 11 passed，0 failed / 0 flaky（15.0s） |
| 同上 | `npx playwright test e2e/board-preferences.spec.ts --repeat-each=8 --reporter=line` | 16 passed（20.0s） |
| 同上 | `npm run build` | 通过；css 16.50 kB / js 258.19 kB（gzip 80.72 kB） |
| PR #7 head `be00e13`（初审隔离检出复测） | 六项检查 | format/lint/typecheck 通过；`npm test` 10 文件 49 条通过（48.90s）；`npm run test:e2e` 11 passed（14.3s，0 flaky）；`npm run build` 与 `GITHUB_PAGES=true npm run build` 均通过，后者资源前缀为 `/application-tracker-dashboard/assets/...` |
| PR #7 head `8be518f`（rebase 后复审复测，已合并为 `bc7ff72`） | 六项检查 | format/lint/typecheck 通过；`npm test` 10 文件 49 条通过（58.55s）；`npm run test:e2e` 11 passed（14.7s，0 flaky）；`npm run build`（css 16.50 kB / js 258.19 kB，gzip 80.72 kB）与 `GITHUB_PAGES=true npm run build` 均通过，后者资源前缀为 `/application-tracker-dashboard/assets/` |

- 测试矩阵明细见 `docs/evidence/phase4-test-matrix.md`（U-01~U-49、E-01~E-11，含对应提交），阶段三证据见 `docs/evidence/phase3-b.md`。
- 文档问题修正结果：PR #7 初审指出的重复第 4 章标题、与 PR #8 的文档冲突以及“Vitest 4.76s / Playwright 7.8s”与实测不一致，已由 A 在 rebase 后的 `8be518f` 修复；最终文档统一采用 B 在 Node 22.22.2 下的实测口径（49 单测 / 11 E2E 0 flaky；PR #7 复审实测 58.55s / 14.7s，PR #6 合并后基线实测 49.93s / 15.0s）。

## 3. 第 6 章材料：B 的 ADR 与 AI 协作记录

### 3.1 ADR 索引与核对

| ADR | 主题 | 维护人 | B 核对结论 |
| --- | --- | --- | --- |
| ADR-001 | 需求与 API 契约/状态流转 | 成员 A | B 参与评审并在阶段二/三实现中遵循 |
| ADR-002 | Mock API 与本地持久化边界 | 成员 A | B 的模块二与流程二依赖该契约，B 在审查 PR #1 时验证失败开关与待投递清理边界 |
| ADR-003 | 设计系统与公共 UI | **成员 B** | B 主笔：tokens、`src/components/ui/`、可访问性与组件边界；对应提交 `f4c922c` |
| ADR-004 | 质量工具链 | **成员 B** | B 主笔：ESLint/Prettier/Vitest/Playwright、六个统一命令与脚本策略；对应提交 `f4c922c` |
| ADR-005 | GitHub Pages 部署 | 成员 A | B 在 PR #7 审查中核对 `base` 条件、workflow 权限与产物路径，详见 `docs/reviews/pr-7-review-b.md` |

### 3.2 B 的 AI 协作记录（ACU 2 条，本人已核对定稿）

> AI 工具：B 在阶段三实现与阶段四审查中使用 AI 编程助手 TraeCode（Trae CN）辅助分析报错、列出方案与阅读 diff；所有命令输出、修改与验证证据由本人实际执行核对，表述已经本人确认定稿。

**ACU-B1：Windows 大小写不敏感导致表单模型与组件同名冲突（阶段三）**

- 任务与情境：实现新增/编辑表单时，模型文件命名为 `applicationForm.ts`、组件文件为 `ApplicationForm.tsx`；`npm run typecheck` 先报模块导出错误，调整后出现 `TS1261/TS1149`，提示两文件仅大小写不同。
- Prompt / AI 参与：把报错原文与两个文件路径交给 AI，AI 判断为 Windows 文件系统大小写不敏感导致的路径冲突，建议把模型文件改名 `applicationFormModel.ts` 并同步更新导入。
- 我的判断：接受改名，拒绝把模型函数合并进组件文件——组件文件只导出组件符合 `react-refresh/only-export-components` 约束，模型独立便于单测直接导入，改名成本更低且不改变对外组件名。
- 修改与验证证据：重命名并更新 `ApplicationForm.tsx`、`ApplicationDetail.tsx` 导入；`npm run typecheck`、`npm run lint` 通过，`npx vitest run src/features/applications` 19 个用例通过；对应提交 `a48d90b`。

**ACU-B2：模拟接口失败后跨路由保留未提交输入（阶段三）**

- 任务与情境：流程二要求“提交失败 → 展示错误并保留输入 → 跳转设置页关闭模拟接口失败 → 返回该记录重试成功”；跨路由会卸载表单/详情组件，仅用组件内 `useState` 保存的输入会丢失。
- Prompt / AI 参与：向 AI 描述流程二与组件卸载约束，AI 比较了“状态提升到 `App`”“URL 参数”“`sessionStorage` 草稿”三种方案，并建议按表单实例存储会话草稿（`jobtrack.draft.application.new.v1`、`jobtrack.draft.application.<id>.v1`、`jobtrack.draft.transition.<id>.v1`），成功或取消时清除。
- 我的判断：采纳 `sessionStorage` 草稿；拒绝 URL 参数（暴露长文本、污染路由、字段变更难以校验），也拒绝修改 A 负责的 `App` 全局状态（越过文件所有权并牵动共享接口）。草稿属于会话级临时数据，不写入业务 `localStorage` 契约键，恢复时仍做类型与合法状态校验。
- 修改与验证证据：新增 `sessionDraft.ts` 及表单/详情草稿恢复逻辑；单测覆盖草稿恢复与取消清除、失败后重试；E2E 流程二覆盖“开启失败保存失败 → 关闭失败返回 → 恢复输入保存成功 → 看板同步”，阶段三 9 条 E2E 全部通过；对应提交 `a48d90b`。

### 3.3 第 6 章需保留的审查与拒绝记录（详见 4.6 与审查文档）

- PR #6 审查中拒绝“依赖 retry / 调大超时把 flaky 当通过”，以 `Request changes`（review `6365746191`）要求从竞态根因修复；A 在 `ea77f0c` 修复后 B 复测通过并 `Approve`（review `6368703807`），PR 合并 `ef54413`。
- PR #7 审查中 B 核实部署配置可用，但以 `Request changes`（review `6370471459`）要求修复重复标题并协调两份文档 PR 的冲突与不一致的测试计时；A 在 rebase 后的 `8be518f` 修复，B 复测通过并复审 `Approve`（review `6372994975`），PR 合并 `bc7ff72`，详见 `docs/reviews/pr-7-review-b.md`。

## 4. 第 7 章材料：B 的个人反思（可并入 7.2）

- **有效做法**：契约先行（字段、状态、错误码、持久化键先冻结再实现）；按用户可见文本和语义角色写断言，兼顾可访问性；把失败当主路径设计（草稿保留、失败可重试、错误态仍可关闭失败开关）；审查结论必须附可复现命令、失败快照与源码行号。
- **不足与教训**：阶段二只盯正常路径，漏掉“错误态下设置页不可达”这类状态组合，之后补了失败注入、空态、校验失败用例；Playwright 本地 `retries` 为 0 但 CI 为 1，本地出现 `1 flaky` 时退出码仍为 0，不能只看退出码，对可疑用例要做 `--repeat-each=8` 压测并在结论中区分 passed / flaky；Windows 文件系统大小写不敏感叠加 TS/ESM 解析会报 TS1261/TS1149，命名与导入要避免只差大小写的文件；收尾依赖双方时间，应更早固定测试冻结时段与交付清单。
- **可迁移方法**：任何异步交互都要检查“请求返回时用户已经做了什么”，编辑中的本地状态不能被后台刷新无条件覆盖，提交时读当前事件值而不是过期 state；AI 用于发散、清单与可疑点提示，用测试输出和源码证据收敛，并能说清“为什么拒绝另一个方案”。
- **后续改进**：用 GitHub Actions 在统一 Node LTS 上自动跑规范检查、单测、E2E 与构建（PR #7 已配置）；补 Firefox/WebKit 与 axe 可访问性扫描；把证据链接、测试数字与 PR/commit 校验纳入提交清单。

## 5. 线上流程二无痕验收记录（已执行并通过）

- 线上 URL：<https://leejing47.github.io/application-tracker-dashboard/>（HTTP 200）
- 部署 commit：`bc7ff726a6796743748d04b2d1b794a1bf966b96`（短 SHA `bc7ff72`，PR #7 合并提交，2026-12-16T14:19:21Z）
- Actions run：<https://github.com/Leejing47/application-tracker-dashboard/actions/runs/49818048407>（2026-12-16T14:19:23Z–14:21:18Z，build 与 deploy 均 `success`；deployment id `8602464694`）
- 浏览器与环境：Playwright 1.66.0 + Chromium 160.0.8195.19，全新 browser context（无本地存储，等价无痕窗口），1280×900 视口，执行日期 2026-12-16
- 步骤与判定（全部通过）：
  1. 无痕打开线上 URL：看板加载 7 条演示记录与 7 种状态统计，页面无阻塞错误；
  2. 设置页开启“模拟接口失败”，出现开启提示；
  3. 编辑“远山网络 · Web 开发实习生”备注并保存失败，出现明确错误文案“模拟接口失败，请检查网络后重试 已保留你填写的内容”，备注输入保留且出现“重试保存”按钮；
  4. 跳转设置页关闭“模拟接口失败”，出现关闭提示；
  5. 返回该记录，编辑草稿恢复正常；重新提交成功，提示“投递记录已更新”并展示修改后的备注；
  6. 将状态更新为“面试”，提示“状态已更新为 面试”且徽章更新；
  7. 返回看板，列表显示“面试”，面试统计同步变为 2；
  8. 刷新页面后列表、统计与备注全部保留；
  9. 在设置页恢复演示数据：恢复为 7 条原始记录，远山网络回到“已投递”，模拟失败开关处于关闭状态。
- 无痕窗口控制台错误 0 条、页面异常 0 条。
- 补充流程一线上核验（B 在同一线上环境执行，2026-12-16）：打开线上 URL → 新增“晨光科技 · 前端开发实习生”时先触发必填校验且已填公司名保留 → 补全后创建成功进入详情 → 看板显示“待投递”且统计为 2 → 更新状态为“已投递” → 返回看板列表与统计同步为 2 → 刷新后记录与备注保留 → 恢复演示数据清除临时记录；共 8 步全部通过，控制台错误 0 条、页面异常 0 条。
- 证据归档：`docs/evidence/online-flow2/` 下流程二截图 `01`–`11`、`acceptance-log.json`；补充流程一截图 `12`–`19`、`flow1-log.json`；记录同步写入 `docs/phase4-deployment-and-handoff.md`、`docs/evidence/phase4-test-matrix.md` 与 `docs/project-document.md` 第 5.8 与 8 章。
- 结论：线上流程二无痕验收通过，流程一线上路径补充核验通过；临时数据已通过恢复演示数据清理。

## 6. 答辩准备要点（B 侧，供演练）

- **定位与边界**：产品围绕单一核心对象“投递记录”，三个模块（看板/统计、表单/详情流转、偏好与数据管理）通过 Mock API 与统一刷新联动；纯前端 SPA + hash 路由 + `localStorage`/`sessionStorage` 边界。
- **负责模块**：模块二（表单模型 `applicationFormModel.ts`、`ApplicationForm`、`ApplicationDetail`、状态流转/撤回说明/删除二次确认、`sessionDraft.ts`）与设计系统/测试工具链（tokens、公共 UI、Vitest/Playwright、ADR-003/004）。
- **两条流程**：流程一（A 牵头）新增→校验→创建→详情更新状态→看板/统计同步→刷新保留；流程二（B 牵头）开启失败→提交失败保留输入→关闭失败→返回草稿恢复→重试成功→看板同步；对应 E2E `e2e/applications.spec.ts` 与基线 `e2e/baseline.spec.ts`、`e2e/board-preferences.spec.ts`。
- **交互与异常**：错误文案 `role="alert"`、普通反馈 `role="status"`、弹窗 Esc/遮罩/焦点恢复、字段错误关联 `aria-describedby`、移动端 390px 无横向滚动；失败开关在错误态仍可操作。
- **测试与缺陷**：49 单测 / 11 E2E 的层次划分；PR #1 的 4 条缺陷闭环；PR #6 竞态 flaky 的复现命令（`--repeat-each=8`）、根因（`refresh` 覆盖编辑态 + `onBlur` 读过期 state）与修复后复测；PR #7 部署配置核对、文档审查两轮结论与线上验收证据。
- **架构与个人提交**：能指认自己提交的 PR #2（`6d140d4`/`f4c922c`）、PR #3（`a546391`/`a48d90b`）、PR #4/#5 文档、PR #8 文档，以及 `docs/reviews/`、`docs/evidence/` 中的证据；能解释为什么选 `sessionStorage` 草稿而不改 `App` 状态或 URL 参数。
