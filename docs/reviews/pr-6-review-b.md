# PR #6 评审记录（成员 B -> 成员 A）

- 评审对象：`feat/board-search-preferences` → `main`（PR #6：看板关键词/状态筛选、列表密度与待办高亮偏好、待投递日期归一化）
- 提交范围：`fe0514a`、`ba862e0b`（head）
- 评审人：成员 B（`cyk666666-source`）
- 日期：2026-12-16
- 结论：初次评审 **Request changes（要求修改）**，存在 1 个阻断项（E2E 竞态 flaky）和 1 个非阻断提醒（Node 版本统一）；成员 A 在 `ea77f0c` 修复后经 B 复测通过，已重新提交 **Approve**（见第 7 节）
- GitHub 初次评审记录：https://github.com/Leejing47/application-tracker-dashboard/pull/6#pullrequestreview-6365746191（review id `6365746191`，状态 `CHANGES_REQUESTED`）
- GitHub 复审记录：https://github.com/Leejing47/application-tracker-dashboard/pull/6#pullrequestreview-6368703807（review id `6368703807`，状态 `APPROVED`，关联提交 `ea77f0c`）
- 审查方式：本地检出 `pull/6/head`（`review/pr-6` 分支）后执行全量质量命令与重复 E2E；同时使用 AI 编程助手（TraeCode）辅助阅读 diff、梳理 `App.tsx` 的数据流并定位竞态路径，所有命令输出、失败快照与结论均由本人核对确认。

## 1. 复测环境与结果

环境：Windows / Node v26.13.0 / npm 11.20.0 / Vitest 5.1.2 / Playwright 1.66.0 + Chromium 160.0.8195.19

| 检查项 | 命令 | 结果 |
| --- | --- | --- |
| 格式 | `npm run format:check` | 通过 |
| Lint | `npm run lint` | 通过 |
| 类型 | `npm run typecheck` | 通过 |
| 单测 | `npm test` | 通过：10 个测试文件、49 条用例（含新增 `src/api/mockApi.test.ts` 3 条日期归一化用例） |
| 构建 | `npm run build` | 通过（`dist` css 16.50 kB / js 258.04 kB） |
| E2E（首轮） | `npm run test:e2e` | **10 passed + 1 flaky**：`e2e/board-preferences.spec.ts:18` 首次失败、`retry #1` 后通过，退出码 0 |
| E2E（重复压测） | `npx playwright test e2e/board-preferences.spec.ts --repeat-each=8 --reporter=line` | **15 passed + 1 flaky**：同一断言 `Expected: 1 / Received: 3`，失败耗时约 7.2s |

说明：失败用例在 `retry #1` 后通过，导致全量命令退出码仍为 0，容易被重试掩盖，因此单独做了 `--repeat-each=8` 重复压测确认。

## 2. [阻断] `e2e/board-preferences.spec.ts:18` 待办高亮阈值存在竞态，E2E 偶发失败

位置：`src/App.tsx:60`、`src/App.tsx:110-119`、`src/App.tsx:296-314`；失败用例 `e2e/board-preferences.spec.ts:18`

失败现场（`test-results/board-preferences-看板搜索与个人展示偏好-保存列表密度与待办高亮阈值，并在看板应用-chromium-repeat4/error-context.md`）：

- 断言：`expect.poll(localStorage 中 jobtrack.prefs.v1 的 highlightWithinDays).toBe(1)` → `Expected: 1, Received: 3`
- 页面快照：`spinbutton "待办高亮阈值（天）"` 值为 `"3"`，`status` 仍为“偏好设置已保存”，`localStorage` 中的值同样为 `3`。即用户输入的 `1` 被重置回 `3` 并写回存储。

根因链路：

1. `src/App.tsx:60`：`refresh()` 每次成功返回都会无条件执行 `setHighlightDraft(String(prefs.highlightWithinDays))`。
2. `src/App.tsx:110-119`：`updatePreferences(patch)` 保存成功后会调用 `await refresh(true)`。用例先修改“列表密度”为 `compact`，该请求内部的 `Promise.all([listApplications, getPreferences])` 带有 250–450ms 模拟延迟；延迟期间用例已执行 `fill('1')`，随后 `refresh` 返回并把 `highlightDraft` 覆盖回 `"3"`。
3. `src/App.tsx:296-314`：阈值输入框的 `onBlur` 读取的是 React state `highlightDraft`（已被覆盖为 `"3"`），而不是 `event.currentTarget.value`，于是把过期的 `3` 提交给 `updatePreferences`，最终 `localStorage` 落成 `3`。

```tsx
// src/App.tsx:53-60 —— refresh 返回后无条件覆盖草稿
const [rows, prefs] = await Promise.all([mockApi.listApplications(), mockApi.getPreferences()]);
if (sequence !== refreshSequence.current) return;
setApplications(rows);
setPreferences(prefs);
setHighlightDraft(String(prefs.highlightWithinDays));

// src/App.tsx:110-115 —— 保存任意偏好后都会重新拉取并触发上面的覆盖
const updated = await mockApi.updatePreferences(patch);
setPreferences(updated);
setNotice('sortBy' in patch ? '默认排序已保存' : '偏好设置已保存');
await refresh(true);

// src/App.tsx:305-308 —— onBlur 读到的是被覆盖后的旧 state
onBlur={() => {
  const value = Number(highlightDraft);
  if (Number.isInteger(value) && value >= 0 && value <= 30) {
    void updatePreferences({ highlightWithinDays: value });
```

修复建议：

1. `refresh` 不要在每次刷新时无条件覆盖正在编辑的 `highlightDraft`：只在首次加载、恢复演示数据、清空数据/错误重试等非编辑场景同步，或增加编辑态标记判断。
2. `onBlur` 使用 `event.currentTarget.value` 计算提交值，避免读取被覆盖的 state。
3. `updatePreferences` 仅在 `'sortBy' in patch` 时调用 `refresh(true)` 重拉列表；`density` / `highlightWithinDays` 更新后 `setPreferences(updated)` 已足够，可同时消除多余请求与覆盖窗口。
4. 补一条稳定性回归（例如保存密度后立即填写阈值并 `blur`，断言输入框与 `localStorage` 均为 `1`），不要依赖 retry 掩盖 flaky。

## 3. [非阻断] Node 版本需统一并在证据中记录实际版本

- 成员 B 本机为 Node v26.13.0 / npm 11.20.0，成员 A 使用 Node 22.16。
- 约定：阶段四定稿前统一 Node 版本（建议 Node 22 LTS，并用 `.nvmrc` / `package.json engines` 固定），测试证据文档记录实际运行版本。
- PR #6 已合并 `ef54413`；成员 B 已按统一 Node 22.22.2 在 `main` 上重跑全套检查，并把 `docs/evidence/phase4-test-matrix.md`、`docs/evidence/phase3-b.md`、`docs/project-document.md` 更新为 49 单测 / 11 E2E 的结果。

## 4. 已确认无问题的部分

- 看板关键词搜索与状态筛选逻辑、列表密度样式切换、阈值高亮与逾期判断均符合需求，新增测试覆盖合理。
- `e2e/baseline.spec.ts` 将 `getByRole('combobox')` 改为 `getByLabel('默认排序')` 是为新增下拉做的合理适配，原断言仍保留，非阻断。
- `src/api/mockApi.ts` 的种子数据使用动态 `todayOffset(days)` 生成，`ba862e0b` 新增的待投递日期归一化用例与实现一致；`listApplications` 按偏好排序、`updatePreferences` 校验并持久化符合 API 契约。
- 未发现对共享 API 契约或阶段二基线测试的破坏。

## 5. 修复与复测跟踪

- [x] 成员 A 按上述建议修复竞态并推送新提交：`ea77f0c`（`fix: prevent highlight preference draft race`）
- [x] 成员 B 拉取新提交，按统一 Node 版本完成全套检查与重复压测（结果见第 7 节）
- [x] 确认不再 flaky 后在 GitHub 重新提交 `Approve`（review id `6368703807`）
- [x] PR #6 由仓库维护者按保护规则合并：合并提交 `ef54413`
- [x] 合并后按统一 Node 版本（Node 22.22.2）在 `main` 上重跑全套并更新测试证据文档（10 文件 49 单测 / 11 E2E / 压测 16 passed）

## 6. 阶段四 4.6 节记录摘要（AI 辅助代码审查与采纳/拒绝）

- 审查任务：对成员 A 的 PR #6 做交叉审查，重点检查新增看板筛选与偏好设置是否存在功能缺陷、竞态以及是否破坏既有基线。
- AI 参与：AI 编程助手辅助通读 diff 与 `src/App.tsx` 数据流、给出竞态根因假设与修复建议，并生成重复压测命令；本人负责实际运行全部检查与重复 E2E、读取失败快照核对界面与 `localStorage` 状态，并最终决定给出 `Request changes` 结论。
- 采纳情况：成员 A 采纳了评论中的全部修复方向——`ea77f0c` 中用 `isHighlightEditing` ref 避免 `refresh` 覆盖编辑中的 `highlightDraft`、`onBlur` 改读 `event.currentTarget.value`、仅 `sortBy` 变更才调用 `refresh(true)`，并补充了输入框值与连续修改 1 → 2 的回归断言；同时加入 `.nvmrc`（22.22.2）和 `package.json` 的 `engines`。
- 拒绝的方案：不采纳“依靠 Playwright retry 或调大超时把 flaky 当作通过”的处理方式，要求从状态同步根因修复并做重复压测验证。
- 结果与验证：B 在 Node v22.22.2 下复测通过（全套检查、49 条单测、11 条 E2E 0 flaky、`board-preferences.spec.ts --repeat-each=8` 16 passed），并在 PR 重新提交 `Approve`（review id `6368703807`）。

## 7. 修复复审与最终结论

- 修复提交：`ea77f0ccbf26b78a70e6ddd68acd750a85769bbd`（PR #6 head，共 3 个提交）
- 改动文件：`src/App.tsx`、`e2e/board-preferences.spec.ts`、`.nvmrc`、`package.json`、`package-lock.json`
- 复审环境：Windows / **Node v22.22.2** / npm 10.9.7（按 `.nvmrc` 与 `engines: >=22.22.2 <23` 统一，执行 `npm ci` 重装依赖）/ Vitest 5.1.2 / Playwright 1.66.0 + Chromium 160.0.8195.19

| 检查项 | 命令 | 结果 |
| --- | --- | --- |
| 格式 | `npm run format:check` | 通过 |
| Lint | `npm run lint` | 通过 |
| 类型 | `npm run typecheck` | 通过 |
| 单测 | `npm test` | 通过：10 个测试文件、49 条用例 |
| 构建 | `npm run build` | 通过（`dist` css 16.50 kB / js 258.19 kB） |
| E2E 全量 | `npm run test:e2e` | **11 passed**（0 failed / 0 flaky，18.2s） |
| E2E 压测 | `npx playwright test e2e/board-preferences.spec.ts --repeat-each=8 --reporter=line` | **16 passed**（20.7s，未再出现 `Expected 1 / Received 3`） |

结论：阻断项已消除，非阻断项（Node 版本与 `engines`）已统一；B 于 2026-12-16 在 PR #6 提交 `Approve`（review id `6368703807`，关联提交 `ea77f0c`），PR #6 已合并 `ef54413`。合并后 B 在 `main`（`ef54413`）按同一环境重跑结果一致：`npm test` 10 文件 49 条通过（49.93s）、`npm run test:e2e` 11 passed（15.0s，0 flaky）、`board-preferences.spec.ts --repeat-each=8` 16 passed（20.0s）、`build` 成功（css 16.50 kB / js 258.19 kB）；测试证据文档已同步更新。
