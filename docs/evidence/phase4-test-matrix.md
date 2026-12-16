# 阶段四测试矩阵（单元测试与端到端脚本）

- 汇总日期：2026-12-16（PR #6 合并后更新）
- 覆盖代码版本：`main`（`ef54413`，PR #6 合并后状态）；阶段二基线来自 `6d140d4`，阶段三来自 `a546391`
- 环境：Windows / **Node v22.22.2**（按 `.nvmrc`）/ npm 10.9.7 / Vitest 5.1.2 + jsdom + Testing Library / Playwright 1.66.0 + Chromium 160.0.8195.19
- 说明：审查 PR #6 首轮复现 flaky 时本机使用 Node v26.13.0 / npm 11.20.0（`10 passed + 1 flaky`）；成员 A 在 `ea77f0c` 修复并加入 `.nvmrc` 与 `engines`（`>=22.22.2 <23`）后，以下结果均在 **Node v22.22.2 / npm 10.9.7** 下执行 `npm ci` 重装依赖后重新运行。
- 最近一次全量执行（2026-12-16，`main` @ `ef54413`）：
  - `npm test`：10 个文件、49 个用例全部通过（耗时 49.93s，本机含 jsdom 环境启动）
  - `npm run test:e2e`：11 个用例全部通过（15.0s，0 failed / 0 flaky；`webServer` 自动启动 `http://127.0.0.1:4173`）
  - `npx playwright test e2e/board-preferences.spec.ts --repeat-each=8 --reporter=line`：16 passed（20.0s）
  - `npm run format:check`、`npm run lint`、`npm run typecheck`：退出码 0
  - `npm run build`：成功（`dist/assets/index-Dgk54Eu3.js` 258.19 kB，gzip 80.72 kB；`index-DSzacZsx.css` 16.50 kB）
- 说明：阶段二 27 个单测来自提交 `f4c922c`（PR #2，合并 `6d140d4`）；阶段三新增 19 个单测来自提交 `a48d90b`（PR #3，合并 `a546391`）；PR #6 新增 3 个日期归一化单测来自 `ba862e0b`（合并 `ef54413`）。E2E 基线 5 条来自 `f4c922c`，阶段三 4 条来自 `a48d90b`，PR #6 新增 2 条来自 `fe0514a`（其中阈值输入框回归断言在 `ea77f0c` 加固）。

## 1. 单元测试矩阵（Vitest + Testing Library）

| 编号 | 测试文件 / 对象 | 用例（断言用户可见行为） | 类型 | 验证点 | 结果 | 提交 |
| --- | --- | --- | --- | --- | --- | --- |
| U-01 | `Button.test.tsx` | 渲染文案并响应点击 | 正常 | 渲染按钮文本；点击触发回调 | 通过 | `f4c922c` |
| U-02 | `Button.test.tsx` | `disabled` 时不可点击 | 边界 | 禁用态不触发点击 | 通过 | `f4c922c` |
| U-03 | `Button.test.tsx` | `loading` 时禁用并通过 `aria-busy` 反馈状态 | 边界/可访问性 | 加载态不可重复提交且可被读屏感知 | 通过 | `f4c922c` |
| U-04 | `FormFields.test.tsx` | `TextField` 通过 `label` 关联输入框并支持受控输入 | 正常/可访问性 | `getByLabelText` 可定位并更新值 | 通过 | `f4c922c` |
| U-05 | `FormFields.test.tsx` | `TextField` 展示提示，错误时切换错误文案与 `aria-invalid` | 异常 | 错误态切换文案、`aria-invalid` 与 `aria-describedby` | 通过 | `f4c922c` |
| U-06 | `FormFields.test.tsx` | `TextAreaField` 多行备注通过 label 访问 | 正常/可访问性 | 多行输入可用标签定位 | 通过 | `f4c922c` |
| U-07 | `FormFields.test.tsx` | `SelectField` 下拉渲染选项、占位项并触发变更 | 正常 | 选项列表、占位项、变更回调 | 通过 | `f4c922c` |
| U-08 | `FormFields.test.tsx` | `SelectField` 在错误态展示错误信息 | 异常 | 错误文案可见且关联控件 | 通过 | `f4c922c` |
| U-09 | `StatusBadge.test.tsx` | 待投递使用 pending 语义色 | 正常 | `data-status` 与 `data-tone` | 通过 | `f4c922c` |
| U-10 | `StatusBadge.test.tsx` | 已投递使用 applied 语义色 | 正常 | `data-status` 与 `data-tone` | 通过 | `f4c922c` |
| U-11 | `StatusBadge.test.tsx` | 笔试使用 written 语义色 | 正常 | `data-status` 与 `data-tone` | 通过 | `f4c922c` |
| U-12 | `StatusBadge.test.tsx` | 面试使用 interview 语义色 | 正常 | `data-status` 与 `data-tone` | 通过 | `f4c922c` |
| U-13 | `StatusBadge.test.tsx` | Offer 使用 offer 语义色 | 正常 | `data-status` 与 `data-tone` | 通过 | `f4c922c` |
| U-14 | `StatusBadge.test.tsx` | 已拒绝使用 rejected 语义色 | 正常 | `data-status` 与 `data-tone` | 通过 | `f4c922c` |
| U-15 | `StatusBadge.test.tsx` | 已撤回使用 withdrawn 语义色 | 正常 | `data-status` 与 `data-tone` | 通过 | `f4c922c` |
| U-16 | `StatusBadge.test.tsx` | 覆盖全部状态枚举，没有遗漏映射 | 边界/完整性 | 枚举全部状态均有 tone 映射 | 通过 | `f4c922c` |
| U-17 | `InlineNotice.test.tsx` | 成功提示使用 `status` 角色，展示标题和内容 | 正常/可访问性 | 成功语义角色与文案 | 通过 | `f4c922c` |
| U-18 | `InlineNotice.test.tsx` | 错误提示使用 `alert` 角色，并可关闭 | 异常/可访问性 | 错误语义角色；点击关闭触发回调 | 通过 | `f4c922c` |
| U-19 | `InlineNotice.test.tsx` | 未传 `onDismiss` 时不渲染关闭按钮 | 边界 | 无可关闭回调时不显示按钮 | 通过 | `f4c922c` |
| U-20 | `Modal.test.tsx` | 关闭时不渲染内容 | 边界 | `open=false` 不渲染对话框 | 通过 | `f4c922c` |
| U-21 | `Modal.test.tsx` | 打开时渲染可访问的对话框与底部操作 | 正常/可访问性 | `dialog` 角色、标题、底部按钮 | 通过 | `f4c922c` |
| U-22 | `Modal.test.tsx` | 按 Esc、点击遮罩和关闭按钮都会触发 `onClose` | 边界/交互 | 三种关闭入口 | 通过 | `f4c922c` |
| U-23 | `Modal.test.tsx` | 点击对话框内部不会关闭，`closeOnBackdrop=false` 时点击遮罩也不关闭 | 边界 | 防误关闭配置 | 通过 | `f4c922c` |
| U-24 | `Modal.test.tsx` | Tab 焦点在对话框内循环 | 可访问性 | 焦点陷阱 | 通过 | `f4c922c` |
| U-25 | `FeedbackStates.test.tsx` | 空状态展示标题、说明与操作入口 | 正常/边界 | 空列表场景可操作 | 通过 | `f4c922c` |
| U-26 | `FeedbackStates.test.tsx` | 加载状态通过 status 角色播报默认文案 | 正常/可访问性 | 默认加载提示与角色 | 通过 | `f4c922c` |
| U-27 | `FeedbackStates.test.tsx` | 加载状态支持自定义文案 | 边界 | 自定义 `label` 生效 | 通过 | `f4c922c` |
| U-28 | `applicationFormModel.test.ts` | `normalizeFormValues` 清理首尾空格，并按状态清理日期 | 正常/边界 | 文本 trim；待投递清 `appliedAt`；终态清 `nextActionAt` | 通过 | `a48d90b` |
| U-29 | `applicationFormModel.test.ts` | `applyStatusChange` 进入非待投递时补当天日期，进入终态清空下一步日期 | 边界 | 状态切换日期联动 | 通过 | `a48d90b` |
| U-30 | `applicationFormModel.test.ts` | `isApplicationFormValues` 拒绝缺失字段或非法状态 | 异常/边界 | 草稿恢复类型守卫 | 通过 | `a48d90b` |
| U-31 | `applicationFormModel.test.ts` | `formatUpdatedAt` 输出本地日期时间，非法值原样返回 | 正常/异常 | 本地时间格式与容错 | 通过 | `a48d90b` |
| U-32 | `ApplicationDetail.test.tsx` | 仅展示合法的下一状态，选择撤回时展示说明 | 正常/边界 | 选项仅来自 `ALLOWED_NEXT_STATUSES`；撤回说明可见 | 通过 | `a48d90b` |
| U-33 | `ApplicationDetail.test.tsx` | 终态记录锁定状态，不提供下一状态选择 | 边界 | 终态不渲染选择框与更新按钮 | 通过 | `a48d90b` |
| U-34 | `ApplicationDetail.test.tsx` | 更新状态成功后刷新共享数据并给出反馈 | 正常 | 调用流转接口、触发刷新、成功通知 | 通过 | `a48d90b` |
| U-35 | `ApplicationDetail.test.tsx` | 更新状态失败时保留所选状态并允许重试 | 异常/恢复 | 错误提示、所选状态保留、重试成功 | 通过 | `a48d90b` |
| U-36 | `ApplicationDetail.test.tsx` | 编辑信息时调用更新接口，成功后返回详情并提示 | 正常 | 编辑提交、返回详情、成功提示 | 通过 | `a48d90b` |
| U-37 | `ApplicationDetail.test.tsx` | 删除前二次确认，取消不删除，确认后返回看板并刷新 | 正常/边界 | 弹窗二次确认；取消保留；确认删除并刷新跳转 | 通过 | `a48d90b` |
| U-38 | `ApplicationDetail.test.tsx` | 删除失败时保留确认弹窗并允许重试 | 异常/恢复 | 失败提示、弹窗保留、重试成功 | 通过 | `a48d90b` |
| U-39 | `ApplicationDetail.test.tsx` | 记录不存在时展示空状态并可返回看板 | 边界 | 空状态文案与返回入口 | 通过 | `a48d90b` |
| U-40 | `ApplicationForm.test.tsx` | 提交前字段校验，错误时保留输入且不调用提交 | 异常/边界 | 字段错误提示、输入不丢、未调用 `onSubmit` | 通过 | `a48d90b` |
| U-41 | `ApplicationForm.test.tsx` | 创建时切换状态自动补充投递日期，提交规范化后的数据 | 正常/边界 | 状态切换补日期、提交值去除首尾空格 | 通过 | `a48d90b` |
| U-42 | `ApplicationForm.test.tsx` | 接口失败时展示错误、保留输入并可重试成功 | 异常/恢复 | 错误提示、输入保留、重试成功并清理草稿 | 通过 | `a48d90b` |
| U-43 | `ApplicationForm.test.tsx` | 未提交草稿重新打开时恢复，点击取消后清除 | 边界/恢复 | 会话草稿恢复；取消清除 | 通过 | `a48d90b` |
| U-44 | `ApplicationForm.test.tsx` | 非终态记录公司+岗位重复时阻止提交 | 异常/重复校验 | 重复提示，阻止提交 | 通过 | `a48d90b` |
| U-45 | `ApplicationForm.test.tsx` | 编辑模式回填原记录、锁定状态，并为终态禁用下一步日期 | 正常/边界 | 原值回填；编辑状态只读；终态禁用下一步日期 | 通过 | `a48d90b` |
| U-46 | `ApplicationForm.test.tsx` | 编辑自身记录不判定重复，并提交完整字段 | 边界/正常 | 排除自身；完整字段提交 | 通过 | `a48d90b` |
| U-47 | `mockApi.test.ts` | 创建时忽略非法或未来的 `appliedAt`：`not-a-date` | 异常/边界 | 待投递创建传入非法日期时归一化为空字符串，并写入 `localStorage` | 通过 | `ba862e0b` |
| U-48 | `mockApi.test.ts` | 创建时忽略非法或未来的 `appliedAt`：`2099-12-31` | 异常/边界 | 待投递创建传入未来日期时归一化为空字符串，并写入 `localStorage` | 通过 | `ba862e0b` |
| U-49 | `mockApi.test.ts` | 更新待投递记录时也清空传入的非法 `appliedAt` | 异常/边界 | 更新待投递记录传入非法日期时清空并持久化 | 通过 | `ba862e0b` |

### 1.1 用例分布检查

| 类别 | 文件数 | 用例数 | 说明 |
| --- | --- | --- | --- |
| 公共 UI 组件 | 6 | 27 | 表单字段、反馈、状态徽标、按钮、弹窗 |
| 表单模型纯函数 | 1 | 4 | 规范化、状态切换、类型守卫、时间格式 |
| 模块二详情 | 1 | 8 | 状态流转、编辑、删除确认、异常与空状态 |
| 模块二表单 | 1 | 7 | 校验、提交、失败重试、草稿、重复与编辑 |
| 数据层日期归一化（PR #6） | 1 | 3 | 待投递记录创建/更新时非法或未来 `appliedAt` 归一化 |
| **合计** | **10** | **49** | 正常路径与边界/异常均有覆盖 |

## 2. 自动化脚本矩阵（Playwright，Chromium）

| 编号 | 测试入口 | 操作步骤 | 预期结果 | 错误注入 / 恢复 | 结果 | 提交 |
| --- | --- | --- | --- | --- | --- | --- |
| E-01 | `e2e/baseline.spec.ts` → `/` | 首次打开看板 | H1、`我的投递`、7 条 `listitem`、摘要文本、统计区“面试”可见；`localStorage` 有 7 条 | 无 | 通过 | `f4c922c` |
| E-02 | `e2e/baseline.spec.ts` → `/#/settings` | 默认排序 `nextActionAt` 改为 `updatedAt`，刷新 | 提示 `默认排序已保存`；刷新后值仍为 `updatedAt`；`jobtrack.prefs.v1` 中 `sortBy=updatedAt` | 无 | 通过 | `f4c922c` |
| E-03 | `e2e/baseline.spec.ts` → `/#/settings` | 清空全部数据确认 → 查看看板 → 刷新 → 恢复演示数据确认 → 查看看板 | 清空提示、空状态、刷新不回填、存储为 0；恢复提示、重新出现 7 条 | 数据清空/恢复边界 | 通过 | `f4c922c` |
| E-04 | `e2e/baseline.spec.ts` → `/#/settings` | 勾选再取消“模拟接口失败”复选框 | 开启/关闭均有 `status` 提示；复选框状态与 `jobtrack.mock.failures.v1` 同步 | 故障开关注入 | 通过 | `f4c922c` |
| E-05 | `e2e/baseline.spec.ts` → `/`（390×844） | 移动端视口查看看板 | `我的投递` 可见；`scrollWidth <= clientWidth + 1` | 无 | 通过 | `f4c922c` |
| E-06 | `e2e/applications.spec.ts` → `/` → 新增/详情/看板 | 进入新增页 → 只填公司提交触发校验 → 补全岗位/城市/来源/链接/备注提交 → 回看板 → 打开新记录改状态为已投递 → 回看板 → 刷新再进详情 | 空提交显示 `请填写岗位名称` 且公司输入保留；创建成功提示、详情标题与备注正确；看板出现新记录且待投递统计由 1 变 2；状态更新提示、徽标变化、已投递统计由 1 变 2；刷新后记录与备注仍在 | 表单校验失败保留输入；刷新持久化回归 | 通过 | `a48d90b` |
| E-07 | `e2e/applications.spec.ts` → `/#/settings` → 详情 → 设置 → 看板 | 开启模拟接口失败 → 打开“远山网络”详情 → 编辑备注保存失败 → 跳设置关闭开关 → 返回详情重新编辑并保存 → 改状态为面试 → 回看板 | 保存失败提示“模拟接口失败，请检查网络后重试”，备注输入保留，出现“重试保存”；关闭开关后返回编辑，备注草稿仍在；保存成功提示并显示新备注；状态更新为面试、徽标更新；看板列表同步为面试、面试统计由 1 变 2 | 接口失败注入 → 关闭失败开关 → 草稿恢复重试成功 | 通过 | `a48d90b` |
| E-08 | `e2e/applications.spec.ts` → `/` → 详情 | 打开 Offer 终态记录“木棉软件” → 点“删除记录”后取消 → 再次删除并确认 | 显示“终态记录已锁定”，无“下一状态”选择框；取消后弹窗关闭且详情仍在；确认后提示“投递记录已删除”、跳回看板、列表从 7 条变 6 条、“木棉软件”消失、Offer 统计变 0 | 二次确认取消/确认；终态锁定 | 通过 | `a48d90b` |
| E-09 | `e2e/applications.spec.ts` → `/#/applications/new`、`/#/applications/demo-4`（390×844） | 打开新增页与演示记录详情页 | 两个页面标题可见；`scrollWidth <= clientWidth + 1`，无横向滚动 | 移动端响应式 | 通过 | `a48d90b` |
| E-10 | `e2e/board-preferences.spec.ts` → `/` | 搜索框输入 `青禾` → 状态筛选切到“面试” → 再切到“笔试” | 搜索后列表剩 1 条并显示“青禾数据 · 软件工程实习生”；“面试”筛选显示空态“没有匹配的投递记录”；“笔试”筛选剩 1 条 | 无 | 通过 | `fe0514a` |
| E-11 | `e2e/board-preferences.spec.ts` → `/#/settings` → `/#/board` | 列表密度选“紧凑”并等待保存提示；待办高亮阈值填 `1` 并失焦；返回看板查看；刷新页面 | 保存后 `localStorage` 的 `highlightWithinDays=1`；看板列表带 `board-list--compact`，`远山网络` 带 `board-list__item--upcoming`；刷新后仍为紧凑 | 偏好保存与异步刷新竞态回归（已验证不覆盖编辑中阈值） | 通过 | `fe0514a`、`ea77f0c` |

### 2.1 端到端覆盖的业务流程核对

| 核心流程 | 覆盖用例 | 说明 |
| --- | --- | --- |
| 流程一：进入看板 → 新增投递 → 列表/统计同步 → 更新状态 → 刷新持久化 | E-06，辅以 E-01/E-02 基线 | 从真实点击、输入、路由跳转到 `localStorage` 持久化与刷新回归全链路覆盖 |
| 流程二：打开详情 → 修改信息/状态 → 触发接口失败 → 显示错误保留输入 → 恢复重试成功 → 返回列表核对同步 | E-07，辅以 E-08 终态/删除 | 通过设置页故障开关注入 `MOCK_FAILURE`，关闭开关后重试成功并核对列表与统计 |
| 看板搜索筛选与偏好应用（PR #6） | E-10、E-11 | 关键词与状态筛选、列表密度与待办高亮阈值保存后在看板生效，并验证刷新持久化与竞态回归 |

## 3. 失败与修复回归记录

| 问题 | 发现方式 | 处理 | 回归验证 |
| --- | --- | --- | --- |
| 模拟接口失败开启后，设置页在错误态不渲染，导致无法关闭开关（流程二卡死） | B 审查 A 的 PR #1（见 `docs/reviews/pr-1-review-b.md` 第 1 条） | A 在 `e122e81` 修复错误态入口 | 阶段三 E-07 覆盖“开启失败 → 关闭开关 → 重试成功” |
| `待投递` 记录绕过 UI 直接调用 API 时 `appliedAt` 未清理 | B 审查 A 的 PR #1（第 2 条） | A 在 `e122e81` 调整规范化与校验 | 阶段三单测 U-28 覆盖待投递清空 `appliedAt` |
| 用提示文案判断 `DUPLICATE` 错误码较脆弱 | B 审查 A 的 PR #1（第 3 条） | A 改为结构化错误码返回 | 相关校验与重复拦截单测通过 |
| 清空数据后页面同时存在操作反馈与加载中两个 `status` 角色，`getByRole('status')` 严格模式冲突 | 阶段二首次运行 E2E 失败 | 脚本改为按文案过滤后断言可见 | 阶段二基线 5 条与阶段三 9 条 E2E 通过 |
| `applicationForm.ts` 与 `ApplicationForm.tsx` 在 Windows 大小写不敏感下冲突（TS1261/TS1149） | 阶段三 `npm run typecheck` 失败 | 模型文件重命名为 `applicationFormModel.ts` 并更新导入 | `typecheck`、`lint` 通过；`src/features/applications` 19 个单测通过 |
| 失败后需跳转设置关闭开关再重试，组件卸载会丢失输入 | 流程二设计评审/实现时识别 | 用 `sessionStorage` 按表单实例保存草稿，成功或取消时清除 | 单测 U-42/U-43 与 E-07 通过 |
| 待办高亮阈值输入被异步偏好刷新覆盖，导致 E2E flaky（`Expected 1 / Received 3`） | B 审查 PR #6：首轮 `10 passed + 1 flaky`；`--repeat-each=8` 出现 `15 passed + 1 flaky`；失败快照显示输入框与 `localStorage` 均为 3 | A 在 `ea77f0c` 用 `isHighlightEditing` ref 避免 `refresh` 覆盖编辑草稿、`onBlur` 读取 `event.currentTarget.value`、仅 `sortBy` 变更触发 `refresh(true)`，并补阈值值断言与连续修改 1→2 回归 | B 在 Node 22.22.2 下复测 E2E 11 passed（0 flaky）、`board-preferences` 压测 16 passed；见 `docs/reviews/pr-6-review-b.md` |

## 4. 覆盖限制与后续改进

- 已接入 GitHub Actions（`.github/workflows/deploy-pages.yml`，PR #7 合入 `bc7ff72`）：`main` 更新或手动触发时执行格式、Lint、类型、单测、Chromium E2E、Pages 构建并发布；2026-12-16 首次远端运行 run `49818048407` build 与 deploy 均 `success`。
- E2E 目前只跑 Chromium，未覆盖 Firefox/WebKit。
- 未做 axe 等自动化无障碍扫描，仅通过语义角色与键盘交互单测覆盖核心可访问性。
- `MOCK_FAILURE` 只能通过设置页开关注入，未模拟真实网络中断、慢请求超时等场景。
- 成员 A 的日期归一化与看板搜索/偏好改动已在 PR #6（合并 `ef54413`）合入，对应回归 U-47~U-49、E-10~E-11 已并入本矩阵；PR #7 合并 `bc7ff72` 后当前 `main` 为 `bc7ff72`（代码与 `8be518f`/`ef54413` 一致，PR #7 复审复测 49 单测 58.55s、11 E2E 14.7s 0 flaky）。
- 页面快照/截图证据与部署后线上验收已归档：`docs/evidence/online-flow2/`（见第 5 节），PR #7 复审与部署记录见 `docs/reviews/pr-7-review-b.md`、`docs/phase4-deployment-and-handoff.md`。

## 5. 线上部署与无痕验收证据

- 线上地址：<https://leejing47.github.io/application-tracker-dashboard/>（HTTP 200）
- 部署 commit：`bc7ff726a6796743748d04b2d1b794a1bf966b96`（`bc7ff72`，PR #7 合并于 2026-12-16T14:19:21Z）
- Actions run：[49818048407](https://github.com/Leejing47/application-tracker-dashboard/actions/runs/49818048407)（2026-12-16T14:19:23Z–14:21:18Z，build 与 deploy 均 `success`；deployment id `8602464694`）
- 验收环境：Playwright 1.66.0 + Chromium 160.0.8195.19，全新 browser context（无本地存储，等价无痕窗口），1280×900 视口，2026-12-16
- 流程二无痕验收（B，9 步全部通过，控制台错误 0、页面异常 0）：打开看板 → 开启模拟失败 → 编辑远山网络备注提交失败且输入保留/出现重试按钮 → 关闭模拟失败 → 返回草稿恢复并重试成功 → 状态更新为面试 → 看板列表与统计同步（面试 2）→ 刷新持久化 → 恢复演示数据还原 7 条并关闭失败开关
- 补充流程一线上核验（B，8 步全部通过，控制台错误 0、页面异常 0）：新增校验保留公司名 → 补全创建成功进入详情 → 看板待投递统计 2 → 更新为已投递 → 看板已投递统计 2 → 刷新后记录与备注保留 → 恢复演示数据清除临时记录
- 证据文件：`docs/evidence/online-flow2/01`–`11`（流程二截图）、`12`–`19`（流程一补充截图）、`acceptance-log.json`、`flow1-log.json`；汇总见 `docs/individual/B-phase4-materials.md` 第 5 节与 `docs/phase4-deployment-and-handoff.md`。
