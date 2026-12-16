# 个人项目报告（成员 B）

- 项目：求职 / 实习投递进度追踪看板（Application Tracker Dashboard）
- 仓库：<https://github.com/Leejing47/application-tracker-dashboard>
- 角色：交互体验与质量保障负责人（模块二 + 设计系统/规范/测试设施 + 流程二 + 文档统合）
- 本人账号：`cyk666666-source`

> 说明：本报告以本人实际承担的工作与独立判断为主，不重复照搬团队项目文档；涉及团队共同产出的部分只写清本人负责或参与审查的环节。相关证据可在 `docs/evidence/`、`docs/reviews/` 与 Git 提交记录中核查。

## 1. 个人负责模块与工程实现（10 分）

### 1.1 负责范围

我在团队中负责三条线的工作：

1. **业务模块二**：投递记录的新建/编辑表单、投递详情页、状态流转（含撤回说明）、删除二次确认，以及这些操作与看板列表、状态统计之间的联动。
2. **跨模块工程任务**：设计系统与公共 UI 组件、ESLint/Prettier 规范工具链、Vitest + Playwright 测试设施与自动化脚本测试；牵头核心流程二（列表 → 详情 → 改状态/下一步安排 → 注入失败或校验错误 → 错误提示 → 恢复重试 → 返回核对列表与统计同步）。
3. **质量与文档**：交叉审查成员 A 的 PR（如 PR #1、PR #6、PR #7）、主笔项目文档第 1、4、5 章、整理过程证据（阶段三证据、阶段四测试矩阵）、执行线上无痕验收并统合最终文档。

### 1.2 关键实现与设计选择

**表单与状态流转（模块二）**

- 将表单逻辑从组件中抽离到 `src/features/applications/applicationFormModel.ts`，统一处理：必填与格式校验（公司、岗位、城市、来源、日期、投递链接）、状态切换时字段清理与补全、重复投递判断（编辑时排除自身、终态记录不参与重复拦截）、终态记录禁止继续流转等规则。组件只负责渲染与交互，规则可被单元测试直接覆盖。
- 在 `ApplicationForm.tsx` 中实现保存中禁用提交、字段级错误提示、接口错误时保留用户输入并允许重试；并用 `sessionDraft.ts` 把未提交草稿暂存到 `sessionStorage`，跨路由往返不丢输入，提交成功或明确放弃后清理，避免把草稿和正式数据混在一起持久化。
- `ApplicationDetail.tsx` 实现详情展示、合法下一状态过滤、状态变更与失败重试、撤回说明、终态锁定原因提示，以及带二次确认的删除流程（失败时保留状态并给出可重试的反馈）。详情页操作成功后通过静默刷新同步看板列表与统计，保证返回看板时不出现旧值。
- 路由接入 `#/applications/new` 与 `#/applications/:id`，新增成功后跳转详情；记录不存在或读取失败时提供可操作的空态/错误态，而不是白屏。

**公共 UI 与设计系统（跨模块工程任务）**

- 搭建 `src/styles/tokens.css` 与 `src/components/ui/`：`Button`、`TextField`、`TextAreaField`、`SelectField`、`StatusBadge`、`InlineNotice`、`Modal`、`EmptyState`、`LoadingState` 等。统一颜色、间距、圆角、聚焦态、禁用态与状态色；`StatusBadge` 依据七种投递状态映射语义色，避免在业务页面散落样式覆盖。
- 可访问性并非事后补丁：公共组件统一使用显式 `label`/`aria-*` 关联、错误文案 `role="alert"`、通知 `role="status"`；`Modal` 处理 Esc 关闭与焦点管理；表单控件保证键盘可操作。这些约束同时让 Playwright 可以用语义定位器稳定操作页面。
- 编写 `ADR-003-design-system.md` 与 `docs/design-system.md`，说明 token、组件边界与响应式断点；编写 `ADR-004-quality-tooling.md`，记录引入 ESLint/Prettier/Vitest/Playwright 的背景、备选和代价。

**测试设施与规范工具链**

- 配置 Vitest 5 + jsdom + Testing Library（`src/test/setup.ts`）、Playwright 与本地 webServer 启动脚本，约定 `format:check`、`lint`、`typecheck`、`test`、`test:e2e`、`build` 六个统一命令；Playwright 采用 `webServer` 拉起 Vite 并在 `127.0.0.1:4173` 以 `--strictPort` 启动，减少端口漂移导致的误报。

### 1.3 本人可追溯的提交与产出

| 类型 | 产出 | 关键提交 / PR |
| --- | --- | --- |
| 设计系统与测试基建 | tokens、公共 UI、规范与测试配置、ADR-003/004 | PR #2（合并 `6d140d4`，提交 `f4c922c`） |
| 模块二实现与测试 | `applicationFormModel`、`ApplicationForm`、`ApplicationDetail`、`sessionDraft`、单测与 `e2e/applications.spec.ts` | PR #3（合并 `a546391`，提交 `a48d90b`） |
| 阶段文档与证据 | 阶段一文档、阶段三证据、测试矩阵、项目文档第 1/4/5 章 | PR #4（合并 `84619f7`）、PR #5（合并 `21802ad`） |
| 交叉审查 | PR #1 审查意见（4 条，A 在 `e122e81` 修复）；PR #6 审查（1 个阻断项，Request changes → 修复后 Approve）；PR #7 初审 Request changes → `8be518f` 修复后复审 Approve | `docs/reviews/pr-1-review-b.md`、`docs/reviews/pr-6-review-b.md`、`docs/reviews/pr-7-review-b.md` |
| 阶段四文档统合与线上验收 | 项目文档第 6/7 章材料、测试矩阵线上证据、PR #8 文档（合并 `9376f35`）、线上无痕验收流程二 9 步与补充流程一 8 步 | `docs/individual/B-phase4-materials.md`、`docs/evidence/online-flow2/` |

## 2. 个人 AI 协作与技术决策（5 分）

### 2.1 协作方式

我把 AI 用在几个具体环节，而不是把生成结果直接当交付物：

- **需求与设计阶段**：让 AI 帮忙把“撤回、删除、重复投递、终态锁定”等歧义点列成待确认项，再由我与 A 逐项冻结进契约；设计系统阶段让 AI 对照页面列出组件 props、交互状态与无障碍缺口，我筛掉过度设计后落成公共组件。
- **实现阶段**：表单模型与组件开发时用 AI 辅助生成边界用例和错误分支检查清单，但所有规则以冻结的 `docs/api-contract-v1.md` 为准，并由我实际运行单测或手工验证。
- **测试与审查阶段**：让 AI 辅助阅读 PR diff、提出可疑路径，再用本机实际命令复现；AI 给出的结论只有在命令输出与失败快照能对上时才采纳。
- **缺陷分析阶段**：用失败快照和源码数据流定位竞态，而不是只看 AI 的猜测。

### 2.2 个人 AI 协作案例（ACU）

以下两条与 `docs/evidence/phase3-b.md` 第 2 节的 ACU 初稿对应，均为我在阶段三真实遇到并保留验证证据的事件。使用的 AI 工具为 TraeCode 编程助手（Trae CN）。

**ACU-1｜Windows 大小写不敏感导致表单模型与组件同名冲突**

- **任务与情境**：实现新增/编辑表单时，我把表单模型放在 `applicationForm.ts`、组件放在 `ApplicationForm.tsx`，分别负责纯逻辑与界面。执行 `npm run typecheck` 时先报模块导出错误，调整后出现 `TS1261/TS1149`，提示两个文件只差大小写；Windows 文件系统不区分大小写，两个路径无法并存。
- **AI 的参与**：AI 根据报错判断这是大小写冲突而不是导入路径写错，建议把模型文件改名为 `applicationFormModel.ts`，并同步更新 `ApplicationForm.tsx`、`ApplicationDetail.tsx` 的导入。
- **我的判断**：接受改名方案，但拒绝把模型函数直接合并进组件文件。原因：组件文件只导出组件符合 `react-refresh/only-export-components` 约束，模型单独成文件便于单元测试直接导入；改名比改目录或合并职责成本更低，也不影响对外组件名。
- **结果与验证**：将文件重命名为 `applicationFormModel.ts` 并更新导入；重新执行 `npm run typecheck`、`npm run lint` 通过；`npx vitest run src/features/applications` 19 个用例通过。对应提交 `a48d90b`。

**ACU-2｜模拟接口失败后跳转关闭开关再回来，如何保留未提交输入**

- **任务与情境**：流程二要求“提交失败 → 展示错误并保留输入 → 去设置页关闭模拟接口失败 → 回来重试成功”。但跳转设置页会让表单/详情组件卸载，仅用组件内 `useState` 保存的输入会丢失，无法满足“保留输入可重试”。
- **AI 的参与**：AI 比较了把状态提升到 `App`、URL 参数、`sessionStorage` 草稿三种方案，并建议按表单实例保存会话草稿（键 `jobtrack.draft.application.new.v1`、`jobtrack.draft.application.<id>.v1`、`jobtrack.draft.transition.<id>.v1`），提交成功或取消时清除。
- **我的判断**：接受 `sessionStorage` 草稿方案，拒绝 URL 参数方案——URL 会暴露长文本、污染路由且字段变更后难以校验；也拒绝修改 A 负责的 `App` 全局状态，因为会越过文件所有权并牵动共享接口。草稿属于会话级临时数据，不写入业务 `localStorage` 契约键，恢复时仍做类型与合法状态校验，避免脏数据绕过校验。
- **结果与验证**：新增 `sessionDraft.ts` 及表单/详情草稿恢复逻辑；单测覆盖草稿恢复与取消清除、失败后重试成功；E2E 流程二验证“开启失败保存失败 → 关闭失败返回 → 恢复输入保存成功 → 看板同步”，9 条 E2E 全部通过。对应提交 `a48d90b`。

### 2.3 独立判断与拒绝

- 在 PR #6 审查中，面对“E2E 重试后能过、PR 页面也能合并”的情况，我拒绝把“重试通过”当作通过：本机全量运行出现 `10 passed + 1 flaky`，压测 `--repeat-each=8` 再次出现 `15 passed + 1 flaky`，因此给 A 留了 `Request changes`，并要求从状态同步根因修复、补稳定性回归，而不是调大超时或依赖重试掩盖问题。A 在 `ea77f0c` 修复并统一 Node 22.22.2 后，我复测通过（E2E 11 passed、压测 16 passed）并重新 Approve，PR #6 已合并 `ef54413`。
- 审查 PR #1 时，我没有只看“检查通过”，而是沿 `refresh()` 失败分支追到设置页渲染条件，指出“开启模拟接口失败后无法关闭会卡死流程二演示”的高优先级问题；A 采纳并在 `e122e81` 修复，我复查后合并。
- 审查 PR #7（部署配置与第 2/3/6/7/8 章文档）时，我隔离检出对方提交 `be00e13` 用 Node 22.22.2 重跑六项检查，并分别验证本地与 `GITHUB_PAGES=true` 构建产物路径正确；虽然部署配置本身可用，但文档存在第 4 章标题重复、与我的文档 PR #8 同文件冲突且测试计时与实测不一致的问题，因此仍按流程要求先修改再批准（review `6370471459`），记录在 `docs/reviews/pr-7-review-b.md`。不因为“代码能跑”就放过交付文档的错误。A 在 rebase 到 `9376f35` 后的 `8be518f` 修复全部问题，我重新隔离检出复测（49 单测 58.55s、11 E2E 14.7s 且 0 flaky、本地与 Pages 构建均通过）后复审 Approve（review `6372994975`），PR #7 合并 `bc7ff72`；A 随后在仓库设置启用 Pages（Actions run `49818048407` 成功，线上地址 <https://leejing47.github.io/application-tracker-dashboard/>），我在线上以全新浏览器上下文完成流程二 9 步与补充流程一 8 步无痕验收，全部通过且控制台错误 0、页面异常 0。
- 在工程配置上，坚持“测试断言用户可见行为、不 mock 被测业务逻辑”和“状态持久化键带版本号、空列表不自动回填演示数据”的边界，避免测试热闹但流程实际不可用。

## 3. 个人测试与质量保障（5 分）

### 3.1 我编写的测试

- **单元测试（阶段三基线：9 个文件 46 条）**：
  - 公共组件：`Button.test.tsx`、`StatusBadge.test.tsx`、`InlineNotice.test.tsx`、`Modal.test.tsx`、`FormFields.test.tsx`、`FeedbackStates.test.tsx`（27 条），覆盖可访问名称、禁用/加载态、状态色、Esc 与焦点、错误/空/加载反馈等。
  - 模块二：`applicationFormModel.test.ts`（4 条）、`ApplicationDetail.test.tsx`（8 条）、`ApplicationForm.test.tsx`（7 条）（19 条），覆盖必填/格式/长度/URL/日期校验、状态切换字段清理、重复投递排除自身与终态、失败保留输入与重试、删除确认与取消、终态锁定等。
  - PR #6 合入后单测变为 10 个文件 49 条（A 新增 `src/api/mockApi.test.ts` 3 条日期归一化回归）。
- **自动化脚本测试（阶段三：9 条 E2E）**：
  - `e2e/baseline.spec.ts`（5 条）：加载与空态、排序/偏好持久化、模拟失败与恢复、清空/恢复演示数据、设置页可访问操作等基线路径。
  - `e2e/applications.spec.ts`（4 条）：新增/编辑/校验失败保留输入、详情状态流转与统计同步、失败注入后的恢复流程二、删除二次确认与列表更新。
  - PR #6 合入后新增 `e2e/board-preferences.spec.ts` 2 条（关键词/状态筛选、密度与待办高亮阈值），E2E 总数变为 11 条。
- **断言有效性**：测试尽量按角色/标签/可见文本定位（如 `getByLabel`、`getByRole`）并断言 DOM 状态与 `localStorage` 持久化结果；失败注入测试会真实走请求层返回错误，而不是在测试里直接改组件 state。

### 3.2 规范检查与构建

- 统一命令：`npm run format:check`、`npm run lint`、`npm run typecheck`、`npm test`、`npm run test:e2e`、`npm run build`。
- 阶段三 B 侧记录：格式、Lint、类型检查均通过；46 条单测通过；9 条 E2E 通过；`build` 成功。见 `docs/evidence/phase3-b.md`。
- PR #6 审查首轮复现问题后，A 在 `ea77f0c` 修复并加入 `.nvmrc`；合并后我在 `main`（`ef54413`）上按统一环境 Windows / Node v22.22.2 / npm 10.9.7 执行 `npm ci` 并重跑全套：`format:check`/`lint`/`typecheck` 通过，`npm test` 10 文件 49 条通过，`npm run test:e2e` 11 条全部通过（0 flaky，15.0s），`board-preferences.spec.ts --repeat-each=8` 16 passed（20.0s），`build` 成功（`dist` css 16.50 kB / js 258.19 kB，gzip js 80.72 kB）。审查首轮用 Node v26.13.0 复现的 `Expected 1 / Received 3` 在统一版本复测中未再出现。
- PR #7 复审复测（`8be518f`，Node 22.22.2）：`format:check`/`lint`/`typecheck` 通过，`npm test` 10 文件 49 条通过（58.55s），`npm run test:e2e` 11 条通过（14.7s，0 flaky），`npm run build` 成功（css 16.50 kB / js 258.19 kB，gzip js 80.72 kB），`GITHUB_PAGES=true npm run build` 产物资源前缀为 `/application-tracker-dashboard/assets/`；证据见 `docs/reviews/pr-7-review-b.md`。
- 线上无痕验收（2026-12-16，线上地址 <https://leejing47.github.io/application-tracker-dashboard/>，部署 commit `bc7ff72`，Actions run `49818048407`）：使用全新 Chromium 浏览器上下文（1280×900，zh-CN）执行流程二 9 步与补充流程一 8 步，全部通过，控制台错误 0、页面异常 0；步骤截图与逐步骤日志见 `docs/evidence/online-flow2/`。

### 3.3 参与的缺陷发现与修复闭环

| 问题 | 发现 / 定位 | 处理与验证 |
| --- | --- | --- |
| 开启“模拟接口失败”后设置页在错误态不渲染，无法关闭开关 | 审查 PR #1 时沿 `refresh()` 错误分支发现 | A 在 `e122e81` 修复，B 复查 |
| 待投递记录通过 API 直接写入时 `appliedAt` 未清理 | 审查 PR #1 指出边界路径 | A 在 `e122e81` 修复并补测试 |
| `DUPLICATE` 错误码靠文案包含判断，文案变化会退化 | PR #1 审查意见 | A 在 `e122e81` 改为结构化判断 |
| 设置页下拉缺少可访问名称 | PR #1 审查建议 | A 在 `e122e81` 补标签关联；阶段三改用公共 `SelectField` |
| Windows 下大小写冲突导致 TS1261/TS1149 | 本地类型检查报错 | 将表单模型文件改名为 `applicationFormModel.ts`，类型检查通过 |
| 多个 `role="status"` 触发 Playwright 严格模式冲突 | E2E 报错 | 测试按文案过滤状态节点，保留真实断言 |
| PR #6 待办高亮阈值竞态导致 E2E flaky（`Expected 1 / Received 3`） | B 审查时全量运行 + `--repeat-each=8` 复现，结合 `App.tsx:60/110-119/296-314` 定位根因 | 在 PR #6 留 `Request changes` 与修复建议；A 在 `ea77f0c` 修复后 B 按 Node 22.22.2 复测通过（11 E2E 0 flaky、压测 16 passed）并重新 Approve，PR #6 合并 `ef54413` |
| PR #7 交付文档与实测不一致（第 4 章标题重复、与 PR #8 冲突、计时 4.76s/7.8s 与实测 49s/15s 不符） | B 审查 PR #7 时隔离复测并与 diff 核对 | B 留 `Request changes`（review `6370471459`）；A 在 `8be518f` 修复后 B 复测通过并 Approve（review `6372994975`），PR #7 合并 `bc7ff72` 并成功部署 |

测试矩阵（对象、正常/边界用例、断言、结果、commit）见 `docs/evidence/phase4-test-matrix.md`；覆盖限制（如未覆盖真实网络/多浏览器）也在其中如实列出。

## 4. 项目理解与整体认识（5 分）

- **产品与业务**：产品聚焦“个人求职/实习投递”这一个核心业务对象——投递记录，覆盖“记录岗位 → 跟进状态与下一步行动 → 回顾与提醒”的闭环。三个模块（看板/统计、详情与表单流转、偏好与数据管理）共享同一份投递数据，模块间通过 Mock API 与统一状态刷新联动，而不是三个互不相干的页面。
- **两条核心流程**：流程一（A 牵头）从看板筛选/浏览进入详情并完成一次完整状态推进；流程二（B 牵头）从列表进入详情修改状态或安排，遇到校验/接口失败时给出错误与恢复路径，重试成功后返回看板核对列表与统计同步。两条流程都经过真实浏览器自动化验证。
- **架构与数据流**：纯前端 SPA，`hash` 路由（`#/board`、`#/settings`、`#/applications/new`、`#/applications/:id`），Mock API 作为唯一数据出入口并统一管理 `localStorage` 持久化键（`jobtrack.applications.v1`、`jobtrack.prefs.v1`、`jobtrack.mock.failures.v1`）与模拟延迟/失败；表单草稿使用 `sessionStorage`，并在成功或放弃后清理。领域校验独立于 UI，供表单、API 和测试共用。
- **技术选型理解**：选择 React + Vite + TypeScript strict，是为了用组件化承接较多交互状态，同时以类型约束共享契约；Vitest + Testing Library 覆盖组件行为和边界，Playwright 覆盖真实用户操作与持久化。Mock API 让前端可以在没有后端的情况下完整演示加载、失败与恢复，但也要接受它与生俱来的边界：数据只在当前浏览器，不能替代真实多端同步。
- **协作认识**：我们约定共享字段和错误码先确认再改，各自只在负责文件中提交，通过 PR 交叉审查；我在审查 A 的代码时重点关注错误形态、异步竞态、列表/详情/统计一致性、刷新后持久化与可访问性；我也从 A 的请求层封装和日期归一化实现中学习了如何把契约边界落到可测试的函数上。

## 5. 个人总结与经验提炼（5 分）

### 5.1 有效做法

1. **契约先行 + 语义定位**：先把字段、状态、错误码、持久化键冻结，再写组件与测试；交互元素保留稳定的 `label`/`role`，让测试既能验证行为，也顺带保证可访问性。
2. **把“失败”当主路径设计**：表单草稿保留、失败可重试、错误态里仍能关闭故障开关，这些不是在演示前补的，而是在实现和审查时按失败路径推演出来的。
3. **审查要有可复现证据**：PR #6 的问题不是凭印象提出，而是附上失败用例、重复运行命令、失败快照与源码行号，A 可以直接复现；这比“看起来有竞态”有效得多。
4. **证据与提交对齐**：每个测试结果都能对应到命令、环境、提交与文档位置，文档中不写无法追溯的结论。

### 5.2 问题与反思

- **早期边界考虑不足**：阶段二曾忽略“错误态下设置页不可达”这类状态组合，说明只测正常路径会漏掉恢复路径；之后在测试矩阵中补齐了失败注入、空态、校验失败等场景。
- **被重试掩盖的 flaky**：Playwright 配置了 `retries: process.env.CI ? 1 : 0`，本地运行出现 `1 flaky` 时退出码仍是 0；如果只看退出码就会误以为通过。之后对可疑用例用 `--repeat-each=8` 压测，并在审查结论中区分 passed / flaky。
- **跨平台细节**：Windows 文件系统大小写不敏感与 ESM/TS 解析叠加，曾导致类型检查报 TS1261/TS1149，改名才解决；后续命名与导入需避免仅大小写不同的文件。
- **文档与协作收尾节奏**：功能完成较早，但第 2/3/8 章、第 6/7 章、部署与线上验收等收尾依赖双方时间；如果更早固定“测试冻结时段”和交付清单，可以减少等待与返工。

### 5.3 可迁移的方法与改进方向

- **对任何异步交互都检查“请求返回时用户已经做了什么”**：输入框草稿、弹窗状态、筛选条件都可能在请求延迟期间变化；对编辑中的本地状态不要被后台刷新无条件覆盖，提交时读取当前事件值而不是过期 state。
- **AI 协作的正确位置**：让 AI 做发散、清单和可疑点提示，让测试、运行结果与源码证据做收敛；对 AI 的方案要能说清“为什么不用另一个”。
- **后续改进**：GitHub Actions 部署工作流已在 PR #7 引入并在 `bc7ff72` 上成功运行（run `49818048407`），后续可在独立 CI 工作流中增加 PR 触发的检查；补充 Firefox/WebKit 浏览器与 axe 可访问性扫描；为 Mock API 增加可复用的竞态/失败注入测试工具；将项目文档中的证据链接与 PR/commit 校验纳入清单。

## 附：个人交付物索引

- 代码：`src/components/ui/`、`src/features/applications/`、`src/styles/tokens.css`、`src/test/setup.ts`、`e2e/baseline.spec.ts`、`e2e/applications.spec.ts`
- 设计/质量文档：`docs/design-system.md`、`docs/adr/ADR-003-design-system.md`、`docs/adr/ADR-004-quality-tooling.md`
- 审查记录：`docs/reviews/pr-1-review-b.md`、`docs/reviews/pr-6-review-b.md`、`docs/reviews/pr-7-review-b.md`
- 阶段证据：`docs/evidence/phase2-b-baseline.md`、`docs/evidence/phase3-b.md`、`docs/evidence/phase4-test-matrix.md`、线上验收证据 `docs/evidence/online-flow2/`
- 阶段四材料与交接：`docs/individual/B-phase4-materials.md`、`docs/phase4-deployment-and-handoff.md`
- 团队项目文档（本人主笔章节）：`docs/project-document.md` 第 1、4、5 章、第 6 章 B 部分与第 7 章摘要
- 个人报告：本文件
