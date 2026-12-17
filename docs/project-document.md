# 求职 / 实习投递进度追踪看板 项目文档

- 课程：Web 编程期末大作业（题目一）
- 小组成员：成员 A（Leejing47）、成员 B（cyk666666-source）
- Git 仓库：https://github.com/Leejing47/application-tracker-dashboard
- 线上地址：<https://leejing47.github.io/application-tracker-dashboard/>
- 文档状态：定稿 v1.0（2026-12-16）
  - 第 1、4、5 章由成员 B 主笔，第 2、3、8 章由成员 A 补充，第 6、7 章由双方个人材料统合；
  - 线上地址、无痕验收、测试数字与 AI 审查记录均依据实际执行结果填写，证据见 `docs/evidence/`、`docs/evidence/online-flow2/` 与 `docs/reviews/`。

## 第 1 章 项目概述与需求分析

### 1.1 背景与产品定位

求职和实习投递过程中，投递记录分散在招聘网站、邮件和聊天记录里，容易忘记跟进进度、错过下一步时间。本项目是一个纯前端、带模拟后端接口的“求职 / 实习投递进度追踪看板”，围绕**投递记录**这一单一核心业务对象，提供投递看板、投递记录管理与个人偏好/演示数据管理三个关联模块。

- 目标用户：正在找实习或校招岗位的学生。
- 核心场景：集中记录投递信息 → 推进投递状态 → 跟踪下一步日期 → 看板汇总统计 → 刷新后仍保留数据。
- 技术形态：React 19 + Vite + TypeScript 单页应用，使用 Mock API 模拟异步请求、校验与可切换的失败场景，数据持久化在浏览器 `localStorage`。

### 1.2 选题类别与范围判定

- 类别判定：满足题目一的全部条件——围绕单一核心对象（投递记录），包含至少 3 个相互关联的业务模块，并由至少 2 条完整流程串联。
- 第一版范围（已冻结）：
  - 投递记录新增、查看、编辑、状态流转、删除；
  - 看板列表、搜索筛选、排序与状态统计；
  - 个人偏好（默认排序、密度、高亮天数）与演示数据管理；
  - 模拟接口失败开关，用于演示错误反馈与恢复；
  - 键盘可用的弹窗与字段、390px 窄屏响应式。
- 不在范围内：真实账号登录、真实后端与数据库、真实招聘网站抓取、消息推送。

### 1.3 核心数据与业务规则

核心实体 `Application` 包含字段：`id`、`company`、`position`、`city`、`source`、`jobUrl`、`appliedAt`、`status`、`nextActionAt`、`notes`、`updatedAt`。

- 状态枚举（7 种）：`待投递`、`已投递`、`笔试`、`面试`、`Offer`、`已拒绝`、`已撤回`。
- 状态流转矩阵（冻结，接口与页面共用）：

| 当前状态 | 允许的下一状态 |
| --- | --- |
| 待投递 | 已投递、已撤回 |
| 已投递 | 笔试、面试、Offer、已拒绝、已撤回 |
| 笔试 | 面试、Offer、已拒绝、已撤回 |
| 面试 | Offer、已拒绝、已撤回 |
| Offer / 已拒绝 / 已撤回 | 终态，不可再流转 |

- 日期规则：日期使用本地日历日 `YYYY-MM-DD`；非待投递必须填写投递日期且不能晚于今天；下一步日期不得早于投递日期；终态记录必须清空下一步日期；待投递记录清空投递日期。
- 校验与重复规则：公司与岗位必填且不超过 50 字；城市、来源、备注有长度上限；岗位链接可选但必须是 `http/https` 网址；同一“公司 + 岗位”的非终态记录不允许重复（编辑时排除自身，终态记录不参与判重）。
- 撤回规则：从任一非终态可流转为“已撤回”，需在状态更新前展示撤回说明；记录保留在列表中并参与统计，不提供恢复或继续流转入口。
- 删除规则：删除前必须二次确认，确认后物理删除，不再参与看板与统计。
- 存储边界：业务数据键 `jobtrack.applications.v1`、偏好键 `jobtrack.prefs.v1`、接口失败开关 `jobtrack.mock.failures.v1`；用户未主动清空时保留已有数据，清空后刷新不回填演示数据；表单失败恢复使用会话级草稿而非业务存储。

### 1.4 模块关系与共享数据

| 模块 | 负责人 | 主要内容 | 共享对象与联动 |
| --- | --- | --- | --- |
| 模块 1：投递看板/列表与统计 | 成员 A | 看板列表、搜索筛选、排序、状态统计、新增入口 | 读取同一份投递记录；新增/编辑/状态变更/删除后同步刷新列表与统计 |
| 模块 2：投递记录表单与详情/状态交互 | 成员 B | 新增/编辑表单、详情页、状态流转、撤回说明、删除确认、失败保留输入与重试 | 通过 Mock API 读写投递记录；成功后触发看板静默刷新 |
| 模块 3：个人偏好与演示数据管理 | 成员 A | 默认排序、密度、高亮天数、清空数据、恢复演示数据、模拟接口失败开关 | 偏好影响看板排序；数据管理操作改变投递记录集合，影响列表与统计 |
| 横切：设计系统与质量工具链 | 成员 B | tokens、公共 UI 组件、ESLint/Prettier/Vitest/Playwright、ADR 与测试证据 | 被模块 1、2、3 复用；保障可访问性、风格统一与回归 |

### 1.5 两条核心业务流程

**流程一：新增投递并推进状态（成员 A 牵头，成员 B 配合）**

1. 进入投递看板，查看看板列表与状态统计；
2. 点击“新增投递”进入表单，空提交或输入非法时看到字段错误，已填内容保留；
3. 填写公司、岗位等信息并保存，成功反馈后进入详情页；
4. 返回看板，新记录可见且“待投递”统计增加；
5. 在详情页选择合法的下一状态并更新，成功反馈后状态徽标更新；
6. 返回看板，列表、筛选与统计同步变化；刷新页面后记录仍保留。

**流程二：接口失败下修改信息/状态并恢复（成员 B 牵头，成员 A 提供接口与持久化）**

1. 在设置页开启“模拟接口失败”；
2. 打开某条投递记录，编辑备注或选择下一状态并提交，Mock API 返回失败；
3. 页面展示明确错误文案并保留用户输入/所选状态，提供重试入口；
4. 跳转设置页关闭模拟接口失败，再返回该记录，此前未提交的输入/状态仍可恢复；
5. 重新提交成功，页面给出成功反馈，详情与看板同步更新；
6. 刷新页面后结果持久化；失败记录可在单测与 E2E 中复现。

### 1.6 非功能需求与约束

- 可访问性：字段必须有可访问名称；错误提示 `role="alert"`，成功/普通反馈 `role="status"`；弹窗支持 Esc、遮罩关闭、焦点陷阱与焦点恢复；键盘焦点可见。
- 响应式：移动端 390px 视口下看板、新增表单、详情页均不得出现横向滚动；560px 以下按钮全宽、表单项单列。
- 视觉一致性：颜色、间距、圆角、阴影统一来自设计 tokens，不硬编码色值。
- 质量要求：提交前通过格式检查、Lint、类型检查、单元测试、E2E 与生产构建；测试断言用户可见结果，不 mock 被测核心逻辑。
- 协作约束：共享 API 契约不可单方面改动；公共组件/tokens 由成员 B 维护；路由、API、Store 由成员 A 维护；所有合并通过 PR 与交叉审查。

## 第 2 章 产品设计与系统架构

### 2.1 信息架构与页面组织

应用使用单页结构，路由由 URL hash 管理，避免静态托管环境需要服务端重写路径。看板是默认入口，设置页管理个人偏好和演示数据；新增页、详情页围绕单条投递记录展开。用户可从看板进入新增或详情，再返回看板查看状态统计和筛选结果。

### 2.2 系统分层与数据流

```text
用户操作
  → React 页面与公共 UI
  → 页面状态 / 共享刷新回调
  → Mock API（延迟、校验、错误注入）
  → localStorage（投递记录、偏好、失败开关）
```

- 页面层：`src/App.tsx` 管理 hash 路由、看板、偏好、全局状态与刷新；`src/features/applications/` 提供创建表单和详情/编辑交互。
- 共享组件：`src/components/ui/` 提供字段、按钮、状态标签、提示和弹窗；视觉变量集中在 `src/styles/tokens.css`。
- 领域与数据层：`src/domain/` 定义实体、状态和校验规则；`src/api/mockApi.ts` 模拟异步接口并负责持久化。页面不直接访问 localStorage。
- 一致性：写操作成功后调用共享刷新路径；看板列表与统计由同一份 `Application[]` 派生，详情与列表读取同一数据源。

### 2.3 状态、异常和持久化边界

状态转换由领域层允许转换表约束；无效日期、重复记录、终态锁定和存储失败通过明确的错误码与可见提示反馈。模拟接口失败开关用于复现异常，表单在失败时保留会话草稿。业务记录、偏好与故障开关分别存入契约定义的 localStorage 键；清空数据后保存空数组，刷新不会重新填充演示数据。

### 2.4 响应式与可访问性交互

样式使用统一 tokens；窄屏布局以 390px 视口作为主要验收尺寸。表单字段有可访问名称，错误提示使用 `alert` 语义，常规反馈使用 `status` 语义，确认弹窗支持键盘关闭与焦点管理。具体行为由公共组件测试和 Playwright 窄屏用例验证。

## 第 3 章 系统实现与工程实践

### 3.1 技术栈与目录职责

项目采用 React 19、TypeScript、Vite 和 Node 22.22.2。Vitest/Testing Library 验证组件和领域行为，Playwright 驱动 Chromium 执行关键用户流程。核心目录职责如下：

| 路径 | 职责 |
| --- | --- |
| `src/App.tsx` | hash 路由、看板/设置视图、列表筛选排序、全局刷新与反馈 |
| `src/domain/` | 投递记录类型、状态定义、日期与字段校验 |
| `src/api/mockApi.ts` | 延迟请求、错误注入、数据读写与 localStorage 持久化 |
| `src/features/applications/` | 新增/编辑表单、详情、状态流转、草稿恢复与删除确认 |
| `src/components/ui/`、`src/styles/` | 可复用组件和设计 tokens |
| `e2e/`、`docs/evidence/` | 浏览器回归脚本、测试矩阵和阶段证据 |

### 3.2 关键实现路径

1. 看板从共享数据派生状态计数，按关键词、状态和排序偏好展示记录；偏好写入成功后更新页面，并由刷新读取持久化结果。
2. 新建/编辑表单在提交前规范化文本和日期，领域/API 层再次验证，避免绕过页面时破坏数据约束。
3. 状态更新使用集中定义的合法转换表；成功后刷新共享数据，确保详情、列表和统计同步。
4. Mock API 通过故障开关返回可重复的失败；用户输入保存在 sessionStorage 草稿中，成功或取消后清除，避免页面切换导致失败输入丢失。
5. 日期以本地日历日 `YYYY-MM-DD` 处理，不使用 UTC 日期截取；待投递和终态的日期在规范化阶段按契约清理。

### 3.3 GitHub Pages 部署

`.github/workflows/deploy-pages.yml` 在 `main` 更新或手动触发时，以 `.nvmrc` 指定的 Node 版本安装锁定依赖，执行格式、Lint、类型、单元测试和生产构建，然后发布 `dist/` 到 GitHub Pages。Vite 仅在 Pages 构建时使用仓库子路径 `/application-tracker-dashboard/`；本地开发保留根路径。仓库 **Settings → Pages** 的 Source 已设为 **GitHub Actions**。PR #7 合并（`bc7ff72`）后首次部署成功：Actions run `49818048407` 于 2026-12-16T14:19:23Z–14:21:18Z 完成 build 与 deploy（`success`），线上地址为 <https://leejing47.github.io/application-tracker-dashboard/>（HTTP 200），资源前缀为 `/application-tracker-dashboard/assets/`。部署后成员 B 已在全新浏览器上下文（等价无痕）完成线上流程二无痕验收，并补充核验流程一线上路径，结果与截图见 5.8、`docs/evidence/online-flow2/` 与 `docs/phase4-deployment-and-handoff.md`。

## 第 4 章 工程协作与代码质量

### 4.1 分工边界与责任矩阵

| 角色 | 主责 | 交叉审查职责 |
| --- | --- | --- |
| 成员 A（Leejing47） | 需求/契约冻结、路由与统一请求层、全局状态、看板/列表/统计、偏好与数据管理、生产构建与部署；牵头流程一 | 审查 B 的业务模块、公共组件复用与测试断言；流程二共同验收 |
| 成员 B（cyk666666-source） | 需求初稿与评审、设计 tokens 与公共 UI、表单/详情/状态交互、测试工具链与测试脚本；牵头流程二 | 审查 A 的契约实现、状态规则、错误恢复与 PR #1 问题闭环；共同验收流程一 |

文件所有权约定：`src/App.tsx`、`src/api/`、`src/domain/` 由 A 维护；`src/components/ui/`、`src/features/applications/`、`src/styles/tokens.css`、测试与质量配置由 B 维护；共享契约与 ADR 需双方确认后更新。

### 4.2 分支、提交与 PR 演进

采用 feature 分支 + PR 合并到 `main`，不直接在 `main` 提交业务改动。

| PR | 作者 | 分支 | 内容 | 审查与修复 | 结果 / 提交 |
| --- | --- | --- | --- | --- | --- |
| #1 | 成员 A | `feat/phase2-foundation` | 工程骨架、领域校验、Mock API、ADR-001/002 | 成员 B 提出 4 条意见（见 `docs/reviews/pr-1-review-b.md`）；A 在 `e122e81` 修复 | 合并 `4ed1d07` |
| #2 | 成员 B | `feat/design-system-test-infra` | 设计系统、公共 UI、质量工具链、阶段二 27 个单测与 5 条 E2E、ADR-003/004 | 成员 A 审查后合并 | 合并 `6d140d4`（功能提交 `f4c922c`，基线格式化 `d3538c8`） |
| #3 | 成员 B | `feat/application-detail-flow` | 新增/编辑表单、详情页、状态流转、撤回说明、删除二次确认、19 个单测与 4 条 E2E | 成员 A 审查后合并 | 合并 `a546391`（功能提交 `a48d90b`） |
| #4 | 成员 B | `docs/phase1-archive-phase3-evidence` | 阶段一文档入仓、阶段三 B 侧证据与 ACU 初稿 | 成员 A 审查后合并 | 合并 `84619f7`（提交 `f99f903`） |
| #5 | 成员 B | `docs/phase4-test-matrix-chapters` | 阶段四测试矩阵、项目文档第 1/4/5 章工作稿 | 成员 A 审查后合并 | 合并 `21802ad`（提交 `d9e8285`） |
| #6 | 成员 A | `feat/board-search-preferences` | 看板搜索与状态筛选、列表密度/待办高亮偏好、待投递日期归一化回归（原 `feat/application-date-regression` 的 `88b132f` 内容已包含在 `ba862e0b` 中） | 成员 B 审查发现待办高亮阈值竞态导致 E2E flaky，初次结论 Request changes；A 在 `ea77f0c` 修复并统一 Node 22.22.2 后，B 按 Node 22.22.2 复测通过并重新 Approve（review `6368703807`）；见 `docs/reviews/pr-6-review-b.md` | 合并 `ef54413`（功能提交 `fe0514a`、日期归一化测试 `ba862e0b`、修复 `ea77f0c`） |
| #7 | 成员 A | `feat/phase4-deployment-docs` | GitHub Pages 部署工作流、`vite.config.ts` 子路径配置、ADR-005、部署交接文档、项目文档第 2/3/6/7/8 章、A 个人报告 | 成员 B 初审 Request changes（review `6370471459`，指出第 4 章标题重复、与 PR #8 同文件冲突、测试计时与实测不一致）；A rebase 到 `9376f35` 并在 `8be518f` 修复；B 按 Node 22.22.2 复测通过并复审 Approve（review `6372994975`）；见 `docs/reviews/pr-7-review-b.md` | 合并 `bc7ff72`（首次 Pages 部署 run `49818048407` 成功） |
| #8 | 成员 B | `docs/pr-6-review-b` | PR #6 审查记录、B 个人报告、PR #1/#6 AI 审查记录整理、阶段四测试矩阵与 B 侧材料 | 成员 A 审查后 Approve（review `6372368101`） | 合并 `9376f35` |
| #9 | 成员 B | `docs/phase4-final-integration` | B 线上验收截图/JSON、最终统合第 6/7 章与个人材料 | 成员 A 审查后合并 | 合并 `233929a` |
| #10 | 成员 A | `codex/post-deployment-evidence` | 部署元数据、A/B 线上验收结果和交接记录 | 成员 B 复核后合并 | 合并 `3bb706a` |

### 4.3 规范与质量工具链

- 格式化：Prettier（`printWidth: 100`、`singleQuote: true`、`endOfLine: lf`），通过 `.gitattributes` 统一 LF，避免 Windows 换行差异导致 `format:check` 失败；建立基线时用独立提交处理历史文件格式，不混入功能改动。
- 静态检查：ESLint 平铺配置检查 TypeScript、React Hooks、React Refresh 规则；`react-hooks/set-state-in-effect` 关闭、`react-refresh/only-export-components` 设为告警的原因记录在 `docs/adr/ADR-004-quality-tooling.md`。
- 类型检查：TypeScript strict，`noUnusedLocals` 与 `noUnusedParameters` 开启；`npm run build` 前先跑 `tsc --noEmit`。
- 测试工具：Vitest + jsdom + Testing Library 负责组件与纯函数单测；Playwright 通过 `webServer` 自动启动开发服务执行真实浏览器流程。
- 依赖与决策记录：技术选型、设计系统与工具链取舍分别记录在 `docs/adr/ADR-001` 至 `ADR-004`。

常用命令：

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
```

### 4.4 设计系统与组件复用

- 设计 tokens 位于 `src/styles/tokens.css`，覆盖背景/表面、边框、文字、主色、语义色、七种状态色、间距、圆角、阴影、字号、动效与响应式约定；页面不得新增硬编码色值。
- 公共组件位于 `src/components/ui/`：`Button`、`TextField`、`TextAreaField`、`SelectField`、`StatusBadge`、`InlineNotice`、`Modal`、`EmptyState`、`LoadingState`。
- 行为与可访问性约定：错误文案关联 `aria-invalid`/`aria-describedby`；`InlineNotice` 错误用 `alert`、其余用 `status`；`Modal` 实现 `role="dialog"`、`aria-modal`、Esc/遮罩关闭、焦点陷阱与恢复；`Button` 加载态设置 `aria-busy`。
- 模块二完全复用公共组件：表单字段使用 `TextField/TextAreaField/SelectField`，状态使用 `StatusBadge`，错误与撤回说明使用 `InlineNotice`，删除二次确认使用 `Modal`；样式 `src/features/applications/applications.css` 只引用 tokens。设计与接口说明见 `docs/design-system.md`、`docs/adr/ADR-003-design-system.md`。

### 4.5 交叉审查与缺陷闭环

成员 B 对成员 A 的 PR #1 给出 4 条具体意见，均对应到代码位置与复现/影响：

| 级别 | 问题 | 结果 |
| --- | --- | --- |
| 高 | 开启模拟接口失败后，设置页在错误态不渲染，失败开关无法关闭，流程二会卡死 | A 在 `e122e81` 让设置页在错误态仍渲染并使用默认偏好兜底；阶段三 E2E 流程二覆盖该路径 |
| 中 | “待投递”记录绕过 UI 调 API 时 `appliedAt` 不校验也不清理 | A 在规范化阶段清空待投递 `appliedAt`；阶段三单测覆盖 |
| 低 | 通过匹配提示文案区分 `DUPLICATE` 错误码较脆弱 | A 改为 `validateApplication` 返回带 `code` 的结构化问题，Mock API 直接使用错误码 |
| 建议 | 设置页“默认排序”下拉缺少可访问名称 | A 用 `<label>` 包裹下拉；不破坏阶段二基线脚本的 `combobox` 定位 |

修复提交 `e122e81` 由 B 复查后 PR #1 合并；`docs/reviews/pr-1-review-b.md` 保留了完整评审意见。阶段二首次运行 E2E 时的 `getByRole('status')` 严格模式冲突也在 `docs/evidence/phase2-b-baseline.md` 中记录了原因与修复。

### 4.6 AI 辅助代码审查与采纳/拒绝记录

按课程要求记录至少 2 次 AI 辅助代码审查；AI 只用于辅助通读 diff、梳理可疑路径与生成检查清单，复现命令、根因结论和是否采纳由本人核对决定，原始记录保存在 `docs/reviews/`。

**记录 1：PR #1 审查（`docs/reviews/pr-1-review-b.md`）**

- 审查对象：A 的 `feat/phase2-foundation`（`src/App.tsx` 错误分支、`mockApi.ts` 错误码、`applicationValidation.ts`、`normalizeInput`）。
- AI 参与与判断：AI 辅助通读错误分支与字段规范化路径，提出候选问题清单；本人逐条对照源码与流程二验收标准筛查，保留可复现的 4 条（设置页在错误态不渲染导致“模拟接口失败”无法关闭、待投递记录绕过 UI 时 `appliedAt` 未清理、`DUPLICATE` 错误码靠文案包含判断、下拉缺少可访问名称），剔除仅属风格偏好的建议。
- 采纳结果：A 全部采纳并在 `e122e81` 修复，B 复查后 PR #1 合并 `4ed1d07`；对应回归覆盖见 `docs/evidence/phase3-b.md`（流程二草稿/失败恢复 E2E）与 `applicationFormModel.test.ts` 等单测。

**记录 2：PR #6 审查（`docs/reviews/pr-6-review-b.md`）**

- 审查对象：A 的 `feat/board-search-preferences`（`src/App.tsx` 搜索/偏好/刷新逻辑、`mockApi.ts` 日期归一化、`e2e/board-preferences.spec.ts`）。
- AI 参与与判断：AI 辅助梳理 `refresh` → `updatePreferences` → 阈值输入框 `onBlur` 的数据流，定位竞态条件；本人实际执行全套检查与重复压测复现（`npm run test:e2e` 出现 `10 passed + 1 flaky`；`npx playwright test e2e/board-preferences.spec.ts --repeat-each=8 --reporter=line` 出现 `15 passed + 1 flaky`，均为 `Expected 1 / Received 3`），并核对失败快照与源码行号后才写入评审意见。
- 采纳/拒绝：拒绝“依赖 Playwright retry 或调大超时把 flaky 当通过”的做法，要求从 `refresh` 覆盖编辑草稿与 `onBlur` 读取过期 state 的根因修复并补稳定性回归；起初在 PR #6 提交 `Request changes`（review `6365746191`）。A 随后在 `ea77f0c` 采纳全部修复方向并补充回归断言与 `.nvmrc`/`engines`（Node 22.22.2）；B 按 Node 22.22.2 复测通过（49 单测、11 E2E 全过、`board-preferences.spec.ts --repeat-each=8` 16 passed，0 flaky），重新提交 `Approve`（review `6368703807`）。PR #6 已合并 `ef54413`；B 随后在 `main`（`ef54413`）上按 Node 22.22.2 重跑全套并更新测试证据。

**记录 3：PR #7 审查（`docs/reviews/pr-7-review-b.md`）**

- 审查对象：A 的 `feat/phase4-deployment-docs`（`.github/workflows/deploy-pages.yml`、`vite.config.ts`、项目文档第 2/3/6/7/8 章、测试矩阵末句与部署文档）。
- AI 参与与判断：AI 辅助通读 workflow 权限、`base` 条件与文档 diff；本人在 Node 22.22.2 下隔离检出复测格式、Lint、类型、49 条单测、11 条 E2E 与两种构建，核对出第 4 章标题重复、与 B 的文档 PR #8 同文件冲突、测试计时与实测不一致等阻断项，提交 `Request changes`（review `6370471459`）。
- 采纳/拒绝：拒绝“部署配置能跑就先合并文档”的妥协，要求 A 先 rebase 保留 B 已核对的 4.6 审查记录与测试证据并修复文档；A 在 `8be518f` 修复后，B 复测通过（49 单测、11 E2E 0 flaky、本地与 Pages 构建均通过）并复审 `Approve`（review `6372994975`），PR #7 合并 `bc7ff72` 并成功部署 Pages。

### 4.7 冲突预防与沟通机制

- 契约冻结：字段、状态流转、错误码与响应文案先写入 `docs/api-contract-v1.md` 再实现；修改契约需先说明旧/新字段、调用方与迁移影响。
- 文件所有权：共享文件不同时编辑；B 的模块不修改 A 维护的路由/API/Store 文件，A 的页面复用 B 的公共组件和 tokens。
- 测试入口冻结：看板摘要文本、设置页控件角色、弹窗与提示文案保持稳定，阶段二基线脚本在阶段三零改动回归通过。
- 交付节奏：阶段三通过 PR 推进；合并后同步 `main` 再进行下一项，避免长期分支漂移。
- 阶段四收尾记录（截至 2026-12-16）：PR #1–#10 均已合并；PR #8 补充 B 对 PR #1/#6 的 AI 审查记录、统一环境测试证据与 B 侧材料；PR #9 归档 B 的线上截图/JSON 并统合第 6/7 章；PR #10 完成部署和双方线上验收信息归档。PR #7 合并 `bc7ff72` 后，Pages 部署 run `49818048407` 成功；A/B 线上流程均通过，证据见 `docs/evidence/online-flow2/` 与 `docs/evidence/phase4-online-acceptance.md`。当前没有未合并 PR。

## 第 5 章 测试与质量保障

### 5.1 测试策略

- **单元/组件测试**：验证公共组件的可访问性与交互、表单模型纯函数、模块二表单与详情的行为；使用 Testing Library 按用户可见文本和语义角色断言，不测试实现细节，不 mock 被测核心业务逻辑（仅对 Mock API 边界做受控替身/真实 Mock API）。
- **端到端测试**：用 Playwright 在真实浏览器里通过用户操作覆盖两条核心流程、刷新持久化、错误注入与恢复、删除确认、移动端无横向滚动，并保留阶段二基线回归。
- **静态与构建检查**：`format:check`、`lint`、`typecheck`、`build` 作为每次提交/合并的最低门槛。
- **错误场景专门化**：利用 `MOCK_FAILURE` 开关控制失败，验证错误提示、输入保留、重试入口与关闭失败后的恢复路径。

### 5.2 测试环境与命令

- 环境：Windows（本地） / **Node v22.22.2**（`.nvmrc`，`package.json` 的 `engines` 为 `>=22.22.2 <23`） / npm 10.9.7；Vitest 5.1.2 + jsdom + Testing Library；Playwright 1.66.0 + Chromium 160.0.8195.19。说明：PR #6 审查首轮复现 flaky 时曾用 Node v26.13.0 / npm 11.20.0；统一版本后已执行 `npm ci` 重装依赖并重跑全部检查。
- 执行命令：`npm test`（单测）、`npm run test:e2e`（E2E，自动启动 `http://127.0.0.1:4173`）、`npm run format:check`、`npm run lint`、`npm run typecheck`、`npm run build`。
- 依赖安装：`npm ci` 安装依赖；E2E 首次运行前执行 `npx playwright install chromium`。
- 计时与稳定性：PR #6 合并后（`main` @ `ef54413`）全量运行中，Vitest 49 个用例耗时 49.93s，Playwright 11 条耗时 15.0s（0 flaky）；`e2e/board-preferences.spec.ts --repeat-each=8` 16 passed（20.0s）。PR #7 复审时（head `8be518f`，合并于 `bc7ff72`，代码与 `ef54413` 一致）在相同 Node 22.22.2 环境下复测，Vitest 49 个用例耗时 58.55s，Playwright 11 条耗时 14.7s（0 flaky）。脚本使用显式角色/文本定位与断言自动等待，无固定长 sleep。

### 5.3 单元测试覆盖摘要

完整矩阵见 `docs/evidence/phase4-test-matrix.md`（逐条列出 49 个用例、验证点、结果与对应提交）。

| 模块 | 测试文件 | 用例数 | 重点覆盖 | 结果 |
| --- | --- | --- | --- | --- |
| 公共组件 | `Button` / `FormFields` / `StatusBadge` / `InlineNotice` / `Modal` / `FeedbackStates` 测试 | 27 | 可访问名称、错误/提示语义角色、禁用与加载、弹窗焦点陷阱与关闭入口、7 种状态 tone 完整性、空/加载态 | 全部通过 |
| 表单模型 | `applicationFormModel.test.ts` | 4 | 规范化、状态切换补日期与终态清空、草稿类型守卫、时间格式化容错 | 全部通过 |
| 详情页 | `ApplicationDetail.test.tsx` | 8 | 合法下一状态与撤回说明、终态锁定、状态更新成功/失败重试、编辑、删除二次确认与失败重试、记录不存在 | 全部通过 |
| 新增/编辑表单 | `ApplicationForm.test.tsx` | 7 | 字段校验与输入保留、状态切换与规范化提交、接口失败重试、草稿恢复与清除、重复记录拦截、编辑回填与自身不判重 | 全部通过 |
| 数据层日期归一化 | `mockApi.test.ts` | 3 | 待投递记录创建/更新时忽略非法或未来 `appliedAt` 并归一化为空 | 全部通过 |
| **合计** | **10 个测试文件** | **49** | 正常、边界、异常与恢复路径 | **全部通过** |

### 5.4 端到端测试覆盖摘要

完整矩阵（入口、操作步骤、预期、错误注入与恢复）见 `docs/evidence/phase4-test-matrix.md`。

| 脚本 | 用例 | 覆盖重点 | 结果 |
| --- | --- | --- | --- |
| `e2e/baseline.spec.ts` | 5 | 首屏演示数据与统计、偏好排序持久化、清空/恢复演示数据、模拟失败开关、移动端无横向滚动 | 全部通过 |
| `e2e/applications.spec.ts` | 4 | 流程一新增校验/创建/状态更新/刷新持久化与统计同步；流程二失败保留输入 → 关闭失败 → 草稿恢复重试 → 状态流转 → 看板同步；终态锁定与删除二次确认；新增/详情移动端无横向滚动 | 全部通过 |
| `e2e/board-preferences.spec.ts` | 2 | 关键词与状态筛选（含空态切换）；列表密度与待办高亮阈值保存后在看板应用、刷新持久化与异步刷新竞态回归 | 全部通过 |
| **合计** | **11** | 两条核心流程、看板筛选与偏好、持久化、错误注入与恢复、响应式 | **全部通过** |

### 5.5 最近一次验证结果

最近一次全量验证：PR #7 head `8be518f`（已合并为 `main` @ `bc7ff72`，代码与 `ef54413` 一致），Windows / Node v22.22.2（`.nvmrc`）/ npm 10.9.7。

| 检查 | 命令 | 结果 | 证据位置 |
| --- | --- | --- | --- |
| 格式 | `npm run format:check` | 通过 | `docs/evidence/phase4-test-matrix.md`、`docs/reviews/pr-7-review-b.md` |
| Lint | `npm run lint` | 通过（退出码 0） | `docs/evidence/phase4-test-matrix.md`、`docs/reviews/pr-7-review-b.md` |
| 类型 | `npm run typecheck` | 通过 | `docs/evidence/phase4-test-matrix.md`、`docs/reviews/pr-7-review-b.md` |
| 单测 | `npm test` | 10 文件 / 49 用例全部通过（58.55s） | `docs/evidence/phase4-test-matrix.md`、`docs/reviews/pr-7-review-b.md` |
| E2E | `npm run test:e2e` | 11 用例全部通过（14.7s，0 flaky） | `docs/evidence/phase4-test-matrix.md`、`docs/reviews/pr-7-review-b.md` |
| E2E 压测 | `npx playwright test e2e/board-preferences.spec.ts --repeat-each=8 --reporter=line` | 16 用例全部通过（20.0s，PR #6 复测） | `docs/evidence/phase4-test-matrix.md`、`docs/reviews/pr-6-review-b.md` |
| 构建 | `npm run build` | 成功（`dist` css 16.50 kB / js 258.19 kB，gzip js 80.72 kB） | `docs/evidence/phase4-test-matrix.md`、`docs/reviews/pr-7-review-b.md` |
| Pages 构建 | `GITHUB_PAGES=true npm run build` | 成功，`dist/index.html` 资源前缀 `/application-tracker-dashboard/assets/` | `docs/reviews/pr-7-review-b.md` |

### 5.6 缺陷与回归记录摘要

- 交叉审查缺陷：PR #1 的 4 条评审意见在 `e122e81` 修复，`docs/reviews/pr-1-review-b.md` 与阶段三测试覆盖闭环（详见 4.5）。
- 测试脚本缺陷：阶段二首次运行 E2E 出现 `getByRole('status')` 严格模式冲突，改为按文案过滤后通过，并记录于 `docs/evidence/phase2-b-baseline.md`。
- 类型冲突缺陷：阶段三 `applicationForm.ts` 与 `ApplicationForm.tsx` 在 Windows 大小写不敏感下冲突（TS1261/TS1149），重命名模型文件为 `applicationFormModel.ts` 后 typecheck/lint/单测通过。
- 恢复路径设计：流程二“失败后需跳转关闭开关再重试”通过 `sessionStorage` 草稿解决，单测与 E2E 双覆盖。
- 异步竞态缺陷：PR #6 审查时发现待办高亮阈值输入被偏好刷新覆盖，导致 E2E flaky（`Expected 1 / Received 3`，首轮 10 passed + 1 flaky、压测 15 passed + 1 flaky）；A 在 `ea77f0c` 修复（编辑草稿 ref 保护、`onBlur` 读 `currentTarget.value`、仅 `sortBy` 触发刷新）并补回归断言，B 在 Node 22.22.2 下复测 11 E2E 全过、压测 16 passed，PR #6 合并 `ef54413`。

### 5.7 覆盖限制与改进计划

- GitHub Actions 部署工作流已由 PR #7 添加，合并后会在发布前执行格式、Lint、类型、单元测试、Chromium E2E 与生产构建；首次远端运行（run `49818048407`，`main` @ `bc7ff72`）build 与 deploy 全部成功，并已在线上完成无痕验收。
- 浏览器脚本目前只跑 Chromium，后续可扩展到 Firefox/WebKit（需评估机器与时间成本）。
- 尚未接入自动化无障碍扫描（如 axe），当前依靠语义角色与键盘交互用例覆盖关键可访问性。
- 故障注入只覆盖 `MOCK_FAILURE`，未覆盖真实断网、慢请求和并发提交。
- PR #6 的日期归一化回归（`src/api/mockApi.test.ts` 3 条）与看板偏好（`e2e/board-preferences.spec.ts` 2 条）已随 `ef54413` 合并；其竞态 flaky 修复与回归已在 Node 22.22.2 下复测，并补入矩阵 U-47~U-49、E-10~E-11。当前全量矩阵为 10 文件 49 单测、11 条 E2E。
- 截图与日志类证据（终端检查记录于审查文档，线上无痕验收见 `docs/evidence/online-flow2/`：流程二 01–11 截图与 `acceptance-log.json`、补充流程一 12–19 截图与 `flow1-log.json`）已归档。

### 5.8 测试与验收证据清单

- [x] PR #6 修复竞态后复测合并，并在统一 Node 22.22.2 下重跑、更新测试矩阵（49 单测 / 11 E2E）
- [x] 阶段四部署后线上 URL 无痕验收记录：线上地址 <https://leejing47.github.io/application-tracker-dashboard/>，部署 commit `bc7ff72`，Actions run `49818048407`；成员 B 以全新 Chromium 浏览器上下文完成流程二 9 步全部通过（0 控制台错误），并补充核验流程一 8 步全部通过；证据见 `docs/evidence/online-flow2/`（19 张步骤截图、`acceptance-log.json`、`flow1-log.json`）与 `docs/phase4-deployment-and-handoff.md`；成员 A 的线上流程一记录与双方验收汇总见 `docs/evidence/phase4-online-acceptance.md`
- [x] 至少 2 次 AI 辅助代码审查记录：PR #1（`docs/reviews/pr-1-review-b.md`，A 在 `e122e81` 修复）、PR #6（`docs/reviews/pr-6-review-b.md`，A 在 `ea77f0c` 修复，B 复测通过并 Approve，合并 `ef54413`）与 PR #7 文档审查（`docs/reviews/pr-7-review-b.md`，A 在 `8be518f` 修复，B 复审 Approve，合并 `bc7ff72`）；摘要见 4.6
- [x] 终端/测试报告截图或导出文件：线上验收日志 `docs/evidence/online-flow2/acceptance-log.json` 与步骤截图已归档，本地复测结果记录于 `docs/reviews/pr-7-review-b.md`、`docs/reviews/pr-6-review-b.md` 与 `docs/evidence/phase4-test-matrix.md`
- [x] B 个人报告与 ACU 表述本人核对定稿（`docs/individual/B-phase4-materials.md`、`docs/reports/personal-report-b.md`）

## 第 6 章 AI 协作与技术决策

### 6.1 ADR 索引

| ADR | 决策 | 记录 |
| --- | --- | --- |
| ADR-001 | 使用 React、Vite、TypeScript 构建单页前端 | `docs/adr/ADR-001-frontend-stack.md` |
| ADR-002 | 用 Mock API 与 localStorage 模拟异步数据服务和持久化 | `docs/adr/ADR-002-mock-persistence.md` |
| ADR-003 | 用统一 tokens 和可访问公共组件保持界面一致 | `docs/adr/ADR-003-design-system.md` |
| ADR-004 | 采用 Prettier、ESLint、Vitest、Playwright 的质量工具链 | `docs/adr/ADR-004-quality-tooling.md` |
| ADR-005 | 用 GitHub Actions 发布 Vite 构建产物到 GitHub Pages | `docs/adr/ADR-005-github-pages-deployment.md` |

### 6.2 成员 A 的 AI 协作记录

成员 A 的完整 ACU 与个人项目报告见 `docs/individual/A-project-report.md`，其自述使用的 AI 工具为 Codex（GPT-6）。三条 ACU 要点如下：

- **ACU-A1 偏好编辑竞态修复**：依据 B 的评审意见，让 AI 辅助定位 `src/App.tsx` 中偏好草稿、刷新回调与失焦保存之间的竞态；A 采纳保存时读取当前输入值、避免无关刷新并补回归断言的建议，经 `ea77f0c` 修复并在 Node 22.22.2 下复测（49 单测、11 E2E、压测 16/16）通过。
- **ACU-A2 GitHub Pages 子路径部署**：由 AI 辅助提出用 Actions 发布 `dist/`、仅在 Pages 构建时设置 Vite `base` 的方案；A 保留 hash 路由、不引入服务端重写，落地 `.github/workflows/deploy-pages.yml`、`vite.config.ts` 与 ADR-005；B 在 PR #7 审查中核对 `base` 条件与 workflow 权限，合并 `bc7ff72` 后 run `49818048407` 部署成功。
- **ACU-A3 核对团队文档与仓库版本一致性**：让 AI 协助比对 Git 合并记录与文档，指出并修正过期的合并表、测试数量和部署地址状态；A 以 merge commit 与 PR 记录为准，不把待部署地址写成已上线。PR #7 交付经 B 复审（review `6372994975`）后合并。

### 6.3 成员 B 的 ADR 核对与 AI 协作记录

完整材料见 `docs/individual/B-phase4-materials.md` 与 `docs/reports/personal-report-b.md`。成员 B 使用的 AI 工具为 TraeCode 编程助手（Trae CN），以下两条 ACU 已由本人核对定稿：

**ACU-B1：Windows 大小写不敏感导致表单模型与组件同名冲突（阶段三）**

- **任务与情境**：实现新增/编辑表单时，模型文件命名 `applicationForm.ts`、组件文件 `ApplicationForm.tsx`；`npm run typecheck` 调整后报 `TS1261/TS1149`，提示两文件仅大小写不同。
- **Prompt / AI 参与**：把报错原文与两个文件路径交给 AI，AI 判断为 Windows 文件系统大小写不敏感导致的路径冲突，建议将模型文件改名为 `applicationFormModel.ts` 并同步更新导入。
- **我的判断**：接受改名，拒绝把模型函数合并进组件文件——组件文件只导出组件符合 `react-refresh/only-export-components` 约束，模型独立便于单测直接导入，改名成本更低且不改变对外组件名。
- **修改与验证证据**：重命名并更新 `ApplicationForm.tsx`、`ApplicationDetail.tsx` 导入；`npm run typecheck`、`npm run lint` 通过，`npx vitest run src/features/applications` 19 个用例通过；对应提交 `a48d90b`。

**ACU-B2：模拟接口失败后跨路由保留未提交输入（阶段三）**

- **任务与情境**：流程二要求“提交失败 → 展示错误并保留输入 → 跳转设置页关闭模拟接口失败 → 返回该记录重试成功”；跨路由会卸载表单/详情组件，仅用组件内 `useState` 保存的输入会丢失。
- **Prompt / AI 参与**：描述流程二与组件卸载约束后，AI 比较“状态提升到 `App`”“URL 参数”“`sessionStorage` 草稿”三种方案，建议按表单实例保存会话草稿（`jobtrack.draft.application.new.v1`、`jobtrack.draft.application.<id>.v1`、`jobtrack.draft.transition.<id>.v1`），成功或取消时清除。
- **我的判断**：采纳 `sessionStorage` 草稿；拒绝 URL 参数（暴露长文本、污染路由、字段变更难以校验），也拒绝修改 A 负责的 `App` 全局状态（越过文件所有权并牵动共享接口）。草稿属于会话级临时数据，不写入业务 `localStorage` 契约键，恢复时仍做类型与合法状态校验。
- **修改与验证证据**：新增 `sessionDraft.ts` 及表单/详情草稿恢复逻辑；单测覆盖草稿恢复与取消清除、失败后重试；E2E 流程二覆盖“开启失败保存失败 → 关闭失败返回 → 恢复输入保存成功 → 看板同步”，阶段三 9 条 E2E 全部通过，最终基线 11 条 E2E 通过；对应提交 `a48d90b`。

**ADR 核对**：B 主笔 ADR-003（设计系统：tokens 与可访问公共组件）与 ADR-004（Prettier/ESLint/Vitest/Playwright 工具链），对应提交 `f4c922c`；参与并遵循 ADR-001/002 契约，在 PR #7 审查中核对 ADR-005 的 `base` 条件、workflow 权限与产物路径。

**独立判断与拒绝**：PR #6 审查中拒绝依赖 Playwright retry 或调大超时掩盖 flaky，要求从 `refresh` 覆盖编辑态与 `onBlur` 读取过期 state 的根因修复并补稳定性回归（`Request changes` review `6365746191`；A 在 `ea77f0c` 修复后 B 复测通过并 `Approve`，review `6368703807`）。PR #7 审查中拒绝“代码能跑就放过文档错误”，初审 `Request changes`（review `6370471459`），A 在 `8be518f` 修复后复审通过并 `Approve`（review `6372994975`）。

## 第 7 章 项目总结与反思

### 7.1 项目总结

本项目从统一投递记录模型出发，将看板、岗位表单/详情和个人偏好/数据管理组织为相互关联的三个模块。Mock API 让前端可在无真实服务端的条件下演示校验、持久化、失败注入与恢复；自动化测试覆盖核心流程和关键边界。阶段三代码已合入 `main`，阶段四已完成 GitHub Pages 部署（`main` @ `bc7ff72`，Actions run `49818048407`）与线上无痕验收（B 流程二 9 步、补充流程一 8 步全部通过），最终测试矩阵与团队材料已归档。

### 7.2 个人反思

- **成员 A**：认识到前端共享数据的一致性不只取决于 API 是否写入成功，也取决于用户编辑草稿、异步读取和刷新时机如何协调；PR #6 的评审推动把偏好保存路径补上连续交互回归而非只看一次最终页面；文档与实现版本需要同步，线上未执行的步骤不能写成已完成。完整反思见 `docs/individual/A-project-report.md` 第 4 节。
- **成员 B**：有效做法是契约先行、按用户可见文本和语义角色写断言、把失败当主路径设计（草稿保留、失败可重试、错误态仍可关闭失败开关）、审查结论附可复现命令与源码证据；不足在于阶段二只盯正常路径漏掉错误态下设置页不可达等状态组合，曾忽视 Playwright 本地 `1 flaky` 退出码仍为 0 的隐患（后续用 `--repeat-each=8` 压测），以及 Windows 大小写不敏感引发 TS1261/TS1149 的命名教训；可迁移经验是任何异步交互都要检查“请求返回时用户已经做了什么”，AI 用于发散、清单与可疑点提示，用测试输出和源码证据收敛。完整反思见 `docs/reports/personal-report-b.md` 第 5 节与 `docs/individual/B-phase4-materials.md` 第 4 节。

## 第 8 章 结论与后续改进

第一版已实现以个人求职/实习投递为中心的三项关联模块和两条端到端流程，满足课程题目一强调的完整业务闭环。当前系统适用于个人演示和本地浏览器存储，不提供账号、多设备同步或真实招聘平台集成。阶段四已完成 GitHub Pages 首次部署（<https://leejing47.github.io/application-tracker-dashboard/>，`bc7ff72`，run `49818048407`）、线上无痕流程验证、最终测试矩阵与团队材料归档。后续可在明确需求后增加数据导入导出、真实后端、账号同步和更多浏览器/无障碍自动化覆盖。

### 附录与提交核对

- API 与字段规则：`docs/api-contract-v1.md`
- 设计系统说明：`docs/design-system.md`
- 测试矩阵：`docs/evidence/phase4-test-matrix.md`
- 阶段一需求基线：`docs/phase1/requirements-draft.md`、`docs/phase1/requirements-review-b.md`
- 部署流程和线上验收记录：`docs/phase4-deployment-and-handoff.md`
- 线上无痕验收证据：`docs/evidence/online-flow2/acceptance-log.json`、`flow1-log.json` 与步骤截图 01–19
- 交叉审查记录：`docs/reviews/pr-1-review-b.md`、`docs/reviews/pr-6-review-b.md`、`docs/reviews/pr-7-review-b.md`
- 个人材料：`docs/reports/personal-report-b.md`、`docs/individual/B-phase4-materials.md`、`docs/individual/A-project-report.md`
- 最终提交核对：
  - [x] 线上地址真实可访问：<https://leejing47.github.io/application-tracker-dashboard/>（HTTP 200，Actions run `49818048407` 成功）
  - [x] 测试数字与最终 commit 对应：`main` @ `bc7ff72`（代码同 `8be518f`/`ef54413`），10 文件 49 单测、11 条 E2E、本地与 Pages 构建均通过
  - [x] A、B 各自的 ACU、反思与个人报告已补齐：第 6、7 章与双方个人报告
  - [x] PR/review/部署证据已归档：PR #1/#6/#7 审查记录、`docs/evidence/online-flow2/`、Actions run `49818048407`
