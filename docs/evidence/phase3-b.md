# 阶段三 B 侧实现与验证证据（模块二）

> 本文件保留阶段三提交时的历史执行记录。原“待补证据清单”现已按阶段四最终交付情况勾销；当前最终验收状态以 `docs/project-document.md` 和 `docs/evidence/phase4-online-acceptance.md` 为准。

- 日期：2026-12-15
- 分支：`feat/application-detail-flow`（PR #3）
- 功能提交：`a48d90b` `feat: add application create/edit form, detail flow and state transitions`
- 合并提交：`a546391`（Merge pull request #3）
- 环境：阶段三执行时为 Windows / Node v26.13.0 / npm 11.20.0 / Playwright 1.66.0；阶段四 PR #6 合并后已按统一环境 **Node v22.22.2 / npm 10.9.7**（`.nvmrc`、`engines >=22.22.2 <23`）重跑验证，最终结果见 `docs/evidence/phase4-test-matrix.md`
- 范围：岗位新增/编辑表单、投递详情、状态流转、撤回说明、删除二次确认、看板与统计同步、Vitest 单测与 Playwright E2E
- 说明：以下为阶段三本地实际执行结果，对应 `a48d90b` 的同一份代码状态；`feat/application-detail-flow` 已合入 `main`（PR #3 合并 `a546391`）。阶段四 PR #6 合并后（`main` @ `ef54413`），在统一 Node v22.22.2 下全量结果为 10 文件 49 单测、11 条 E2E 全部通过。

## 1. 已归档事实

### 1.1 代码与 PR

| 项目 | 内容 |
| --- | --- |
| PR | [#3 feat: 阶段三 投递新增/编辑表单、详情页与状态流转](https://github.com/Leejing47/application-tracker-dashboard/pull/3) |
| 功能提交 | `a48d90b`（12 files changed, 1687 insertions(+), 29 deletions(-)） |
| 合并提交 | `a546391` |
| 契约依赖 | `docs/api-contract-v1.md`（未改动共享契约与 A 负责文件） |

主要文件：

- `src/features/applications/ApplicationForm.tsx`：新增/编辑复用表单、字段校验、状态切换自动补投递日期、终态禁用下一步日期、失败保留输入并可重试、会话草稿恢复
- `src/features/applications/ApplicationDetail.tsx`：详情展示、合法下一状态选项、撤回说明、终态锁定、编辑、状态更新失败重试、删除二次确认弹窗
- `src/features/applications/CreateApplicationPage.tsx`：新增页容器
- `src/features/applications/applicationFormModel.ts`：表单值规范化、状态变更、类型守卫、时间格式化
- `src/features/applications/sessionDraft.ts`：`sessionStorage` 草稿读写与清理
- `src/features/applications/errors.ts`：`MockApiError` 文案映射
- `src/features/applications/applications.css`：复用设计 tokens 的响应式样式
- `src/App.tsx`：`#/applications/new`、`#/applications/:id` 路由、看板新增入口、操作后静默刷新同步统计

### 1.2 格式化与静态检查

```text
> npm run format:check
All matched files use Prettier code style!

> npm run lint
> eslint .
（无错误输出，退出码 0）

> npm run typecheck
> tsc --noEmit
（无错误输出，退出码 0）
```

### 1.3 单元测试（Vitest）

```text
> npm test
> vitest run

 ✓ src/features/applications/applicationFormModel.test.ts (4 tests)
 ✓ src/components/ui/FeedbackStates.test.tsx (3 tests)
 ✓ src/components/ui/StatusBadge.test.tsx (8 tests)
 ✓ src/components/ui/InlineNotice.test.tsx (3 tests)
 ✓ src/components/ui/Button.test.tsx (3 tests)
 ✓ src/components/ui/FormFields.test.tsx (5 tests)
 ✓ src/components/ui/Modal.test.tsx (5 tests)
 ✓ src/features/applications/ApplicationDetail.test.tsx (8 tests)
 ✓ src/features/applications/ApplicationForm.test.tsx (7 tests)

 Test Files  9 passed (9)
      Tests  46 passed (46)
```

阶段三新增 3 个测试文件、19 个用例：

- `applicationFormModel.test.ts`（4）：表单规范化、状态切换补日期/清空规则、类型守卫、更新时间格式化
- `ApplicationForm.test.tsx`（7）：字段校验与聚焦、非法输入保留、状态切换与规范化提交、接口失败保留输入并重试、草稿恢复/取消清除、重复记录拦截、编辑回填与终态禁用、编辑自身不判重
- `ApplicationDetail.test.tsx`（8）：合法状态选项与撤回说明、终态锁定、状态更新成功、状态更新失败重试、编辑更新、删除取消/确认、删除失败重试、记录不存在

### 1.4 端到端测试（Playwright）

```text
> npm run test:e2e
> playwright test

Running 9 tests using 8 workers

  ok 1 [chromium] › e2e\applications.spec.ts:4:3 › 流程一：校验失败保留输入，新增记录、更新状态后看板与统计同步并可持久化 (7.0s)
  ok 2 [chromium] › e2e\applications.spec.ts:63:3 › 流程二：接口失败保留输入并可恢复重试，编辑与状态流转后看板同步 (6.2s)
  ok 3 [chromium] › e2e\applications.spec.ts:109:3 › 终态记录锁定状态，删除需二次确认并从看板与统计移除 (5.2s)
  ok 4 [chromium] › e2e\applications.spec.ts:138:3 › 新增表单与详情页在移动端视口无横向滚动 (3.9s)
  ok 5 [chromium] › e2e\baseline.spec.ts:4:3 › 阶段二基线：首次进入看板展示演示数据与状态统计 (2.4s)
  ok 6 [chromium] › e2e\baseline.spec.ts:22:3 › 阶段二基线：修改默认排序后刷新页面仍保留偏好 (5.3s)
  ok 7 [chromium] › e2e\baseline.spec.ts:42:3 › 阶段二基线：清空数据后刷新不回填演示数据，恢复演示数据后重新出现 7 条记录 (4.9s)
  ok 8 [chromium] › e2e\baseline.spec.ts:77:3 › 阶段二基线：模拟接口失败开关可以开启并关闭 (3.0s)
  ok 9 [chromium] › e2e\baseline.spec.ts:99:3 › 阶段二基线：页面可响应移动端视口且无横向滚动 (1.2s)

  9 passed (12.1s)
```

覆盖点：

- 流程一：空提交校验提示 → 填写并创建 → 看板列表与统计同步 → 详情更新状态 → 刷新后仍保留
- 流程二：开启模拟接口失败 → 编辑保存失败保留输入 → 跳转设置关闭失败 → 返回恢复草稿保存成功 → 状态流转为面试 → 看板统计同步
- 终态记录锁定状态，删除弹窗取消不删除、确认后从看板与统计移除
- 390px 移动端新增表单与详情页无横向滚动
- 阶段二基线 5 条全部回归通过

### 1.5 生产构建

```text
> npm run build
> tsc --noEmit && vite build

✓ 53 modules transformed.
dist/index.html                 0.48 kB │ gzip:  0.34 kB
dist/assets/index-B4UEdN24.css 15.80 kB │ gzip:  3.80 kB
dist/assets/index-Cza2Hptr.js 256.34 kB │ gzip: 80.09 kB
✓ built in 1.41s
```

## 2. ACU 初稿（已由成员 B 在阶段四核对定稿）

本节保留阶段三归档时的初稿。B 已核对并定稿的个人 ACU 见 `docs/individual/B-phase4-materials.md` 和 `docs/reports/personal-report-b.md`；课程提交以这两份阶段四材料为准。

> 以下两条来自阶段三真实开发过程，按“任务与情境 / AI 的参与 / 我的判断 / 结果与验证”整理为初稿；定稿前请本人核对技术细节与表述，必要时补充自己的判断依据。

### ACU-1：Windows 大小写不敏感导致表单模型与组件同名冲突

- 任务与情境：实现新增/编辑表单时，把表单模型放在 `applicationForm.ts`、组件放在 `ApplicationForm.tsx`，各自负责纯函数与界面。执行 `npm run typecheck` 时先报模块导出错误，重命名辅助文件后又出现 `TS1261/TS1149`，提示两个文件只差大小写；Windows 文件系统不区分大小写，无法同时存在这两个路径。
- AI 的参与：AI 诊断出是大小写冲突而不是导入路径写错，建议把表单模型文件改名为 `applicationFormModel.ts` 并同步更新 `ApplicationForm.tsx`、`ApplicationDetail.tsx` 的导入。
- 我的判断：接受改名方案，不把模型函数塞进组件文件。原因：组件文件只导出组件符合 `react-refresh/only-export-components` 约束，模型单独成文件便于单测直接导入；改名比改目录或合并职责成本更低，也不会影响对外组件名。
- 结果与验证：文件重命名为 `applicationFormModel.ts` 并更新导入；重新执行 `npm run typecheck`、`npm run lint` 通过；`npx vitest run src/features/applications` 19 个用例通过。对应提交 `a48d90b`。

### ACU-2：模拟接口失败后跳转关闭开关再回来，如何保留未提交输入

- 任务与情境：流程二要求“提交失败 → 展示错误并保留输入 → 去设置页关闭模拟接口失败 → 回来重试成功”。但跳转设置页会让详情/表单组件卸载，仅用组件内 `useState` 保存的输入会丢失，无法满足“保留输入可重试”。
- AI 的参与：AI 比较了把状态提升到 App、URL 参数、`sessionStorage` 草稿三种方案，并建议用 `sessionStorage` 按表单实例保存草稿（键 `jobtrack.draft.application.new.v1`、`jobtrack.draft.application.<id>.v1`、`jobtrack.draft.transition.<id>.v1`），提交成功或取消时清除。
- 我的判断：接受 `sessionStorage` 草稿方案。理由：只改 B 负责的表单/详情组件，不动 A 的 App 状态与接口；草稿属于会话级临时数据，不写入业务 `localStorage` 契约键；恢复时仍校验类型和合法状态，避免脏数据绕过校验。URL 参数会暴露长文本且不必要。
- 结果与验证：新增 `sessionDraft.ts` 及表单/详情草稿恢复逻辑；单测覆盖草稿恢复与取消清除、失败后重试成功；E2E 流程二验证“开启失败保存失败 → 关闭失败返回 → 恢复输入保存成功 → 看板同步”，9 条 E2E 全部通过。对应提交 `a48d90b`。

## 3. 证据清单（阶段三快照，阶段四收尾状态已更新）

以下内容 GitHub 上看不到或需要额外整理，按优先级保留：

- [x] 检查日志与测试结果：`docs/evidence/phase4-test-matrix.md`、`docs/reviews/pr-6-review-b.md`、`docs/reviews/pr-7-review-b.md`（若老师另行要求终端原始截图，再按要求补交）
- [x] 浏览器流程证据：`docs/evidence/online-flow2/` 保存线上验收 19 张步骤截图及两个 JSON 日志；本地 E2E 汇总见测试矩阵与 PR review 记录
- [x] AI 辅助代码审查记录至少 2 次：PR #1 见 `docs/reviews/pr-1-review-b.md`（A 在 `e122e81` 修复）；PR #6 见 `docs/reviews/pr-6-review-b.md`（A 在 `ea77f0c` 修复，B 按 Node 22.22.2 复测通过并重新 Approve，review `6368703807`）；摘要见 `docs/project-document.md` 4.6
- [x] 审查成员 A 的 PR #6：因竞态导致 E2E flaky 提交 1 条可复现实质意见并要求修改；A 修复提交 `ea77f0c` 已通过 B 复测（49 单测、11 E2E 0 flaky、重复压测 16 passed），PR #6 已合并 `ef54413`
- [x] ACU 记录由 B 本人核对定稿，见 `docs/individual/B-phase4-materials.md` 与 `docs/reports/personal-report-b.md`
- [x] 阶段四线上 URL 无痕验证、项目文档、个人报告与答辩材料归档，见 `docs/evidence/phase4-online-acceptance.md` 与 `docs/project-document.md`

## 4. 关联链接

- 仓库：https://github.com/Leejing47/application-tracker-dashboard
- PR #3：https://github.com/Leejing47/application-tracker-dashboard/pull/3
- 契约：`docs/api-contract-v1.md`
- 设计系统与规范：`docs/design-system.md`、`docs/adr/ADR-003-design-system.md`、`docs/adr/ADR-004-quality-tooling.md`
- 阶段一归档：`docs/phase1/requirements-draft.md`、`docs/phase1/requirements-review-b.md`、`docs/phase1/phase2-handoff-b.md`
- 阶段二基线证据：`docs/evidence/phase2-b-baseline.md`
