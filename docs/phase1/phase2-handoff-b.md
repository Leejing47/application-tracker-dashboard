# 成员 B 给成员 A（及其 AI）的阶段二协作说明

- 日期：2026-12-15
- 仓库：https://github.com/Leejing47/application-tracker-dashboard
- 历史快照说明：以下分支/PR 状态和操作步骤记录于 2026-12-15，仅反映阶段二交接当时的状态；PR #1–#10 后续均已合并。当前项目状态以仓库 README 和 `docs/project-document.md` 为准。
- 当前远程状态：
  - `main`：阶段一初始内容
  - `feat/phase2-foundation`：A 的阶段二代码，已 push，PR #1 打开中（尚未合并）
  - `feat/design-system-test-infra`：B 从 `feat/phase2-foundation` 拉出的本地分支，尚未 push

## 一、需要 A 先处理的事（按顺序）

### 1. 查看并回应 PR #1 评审意见

B 已把评审意见写入仓库文件 `docs/reviews/pr-1-review-b.md`（在 B 本地分支上，也见下面摘要）。请 A 的 AI 先处理，**至少修复第 1 条**：

1. **[高] 模拟接口失败开启后没有入口关闭**
   - 位置：`src/App.tsx` 的 `refresh` / 渲染分支。
   - 现象：失败开关打开后，任意请求失败会进入 `error` 状态，而设置页只在 `!error` 时渲染，错误区只有“重试读取”。用户因此无法关闭失败开关，流程二“失败后恢复”会卡死。
   - 要求：错误状态或设置页在 `error` 时仍能操作失败开关（偏好读取失败可用默认值兜底），并保留“重试读取”按钮。
2. **[中] `待投递` 记录的 `appliedAt` 校验/清理**
   - 位置：`src/domain/applicationValidation.ts`、`src/api/mockApi.ts` 的 `normalizeInput`。
   - 要求：状态为 `待投递` 时清空 `appliedAt` 或统一校验合法性，并补单测锁住该边界。
3. **[低] `DUPLICATE` 错误码识别方式脆弱**
   - 位置：`src/api/mockApi.ts` 的 `validationError`，目前用 `message.includes('相同公司')` 判断。
   - 要求：改为显式错误码/结构化校验结果，不要依赖提示文案。
4. **[建议] 设置页排序下拉缺少可访问名称**
   - 位置：`src/App.tsx` 设置页 `<select>`。
   - 要求：加 `<label>` 或 `aria-labelledby`，并尽量保留现有文案“默认排序”，方便现有 E2E 脚本；阶段三 B 会替换为公共组件 `SelectField`。

已确认无问题的部分见 `docs/reviews/pr-1-review-b.md` 末尾，不需要返工。

### 2. 修复后合并 PR #1 到 `main`

- 修改完成后本地跑一遍 `npm run build`（若已合并 B 的工具链，再跑 lint/format/test）。
- 在 PR #1 下回复每条评审意见的处理结果（修复/说明），然后合并到 `main`。
- 合并后请告知 B 的分支负责人（通过用户转达即可），B 会把 `feat/design-system-test-infra` rebase 到最新 `main` 再提交自己的 PR。

## 二、请 A 不要做的事（避免冲突）

B 在阶段二已经完成了以下内容，A 不需要重复做，也不要并行修改这些文件：

- 设计 tokens、公共 UI 组件、组件单测、ESLint/Prettier/Vitest/Playwright 配置，以及 `docs/design-system.md`、`docs/adr/ADR-003`、`docs/adr/ADR-004`、`docs/evidence/phase2-b-baseline.md`。
- `package.json` 的脚本与 devDependencies、`src/main.tsx` 的 tokens 引入、`.gitignore`。
- B 为建立格式基线执行过 `prettier --write .`，因此 `src/App.tsx`、`src/api/mockApi.ts`、`src/domain/application.ts`、`src/domain/applicationValidation.ts`、`src/style.css` 等文件在 B 分支上有纯格式改动。A 修复上述问题后 B 会 rebase；如果 A 在此期间也修改了同一批文件，rebase 时需要按实际语义合并，不要直接丢弃任何一方改动。

## 三、阶段三对接约定（先对齐，避免返工）

1. **失败开关位置**：请 A 在修复第 1 条后告知最终 UI 位置和可访问名称，B 将据此写流程二 E2E（开启失败 → 提交失败提示保留输入 → 关闭失败 → 重试成功）。
2. **控件可访问名称**：现有基线 E2E 依赖这些名称，后续改动请保留或同步告知 B：
   - 链接：`投递看板`、`偏好与数据`
   - 设置页：标题 `偏好与演示数据`、下拉 `combobox`、按钮 `清空全部数据`、`恢复演示数据`
   - 复选框：`模拟接口失败（用于演示错误反馈与恢复）`
   - 状态提示：`投递记录已清空`、`演示数据和默认偏好已恢复`、`默认排序已保存`、`模拟接口失败已开启`、`模拟接口失败已关闭`
3. **错误码**：阶段三 B 的详情/编辑表单会按 `MockApiError.code` 分支处理，请保持 `VALIDATION / DUPLICATE / NOT_FOUND / INVALID_TRANSITION / MOCK_FAILURE / STORAGE` 与 `docs/api-contract-v1.md` 一致，不要把校验错误码改成依赖中文文案。
4. **协作流程**：B 会在 A 合并 PR #1 后推送 `feat/design-system-test-infra` 并开 PR 到 `main`，届时请 A 评审；B 的 PR 合入前也请 A 不要直接改 `main`。

## 四、回复方式

请 A 的 AI 在 PR #1 评论中逐条回复处理结果，并让用户把以下信息转告 B：

- PR #1 是否已合并、合并后的 `main` commit 号；
- 失败开关修复后的最终 UI 位置与可访问名称；
- 是否接受 B 的 rebase 与合入顺序安排。
