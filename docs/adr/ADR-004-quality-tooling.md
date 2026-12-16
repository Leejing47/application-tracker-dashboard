# ADR-004：代码质量与测试工具链

- 状态：已采纳
- 决策人：成员 B
- 日期：2026-12-15
- 相关范围：ESLint、Prettier、Vitest、Testing Library、Playwright

## 背景

阶段二需要建立可复现的质量基线：统一代码风格、提交前可本地检查、为组件与核心流程提供自动化测试，并保留真实运行日志作为验收证据。A 的脚手架只有 `dev`、`build`、`preview` 三个脚本，没有 lint、格式化与测试配置。

## 决策

### ESLint 与 Prettier

- ESLint 10 flat config（`eslint.config.js`），启用 `@eslint/js`、`typescript-eslint`、`eslint-plugin-react-hooks`、`eslint-plugin-react-refresh`，最后用 `eslint-config-prettier` 关闭与 Prettier 冲突的格式规则。
- 暂关闭 `react-hooks/set-state-in-effect`：A 的 `App.tsx` 在挂载 effect 中同步设置 mock 开关属于阶段二可接受写法，待阶段三重构数据层时再启用；其余 hooks 规则保持开启。
- Prettier 配置为单引号、分号、尾逗号、100 列、LF；忽略 Markdown、构建产物和锁文件（`package-lock.json` 由 npm 维护）。
- 新增脚本：`lint`、`lint:fix`、`format`、`format:check`、`typecheck`、`test`、`test:watch`、`test:e2e`。
- 建立基线时对全仓库执行了一次 `prettier --write`，因此 `src/App.tsx`、`src/api/mockApi.ts` 等 A 的文件存在纯格式改动，单独作为一个改造提交，便于审查。

### 单元测试

- 采用 Vitest 5 + jsdom + Testing Library（React / user-event / jest-dom）。
- 配置独立放在 `vitest.config.ts`，不改动 `vite.config.ts`；测试代码与组件同目录（`*.test.tsx`），`tsconfig` 复用并使 `npm run build` 同时做测试文件的类型检查。
- `src/test/setup.ts` 注册 jest-dom 断言并在每个用例后调用 `cleanup()`（未开启全局 API，测试内显式导入 `describe/it/expect/vi`）。
- 阶段二示例覆盖：`Button` 点击/禁用/加载态，三类字段的 label 关联与错误态，`StatusBadge` 全状态映射，`InlineNotice` 角色与关闭，`Modal` 的打开/关闭/焦点循环/Esc/遮罩，`EmptyState` 与 `LoadingState`。

### 端到端测试

- 采用 Playwright（Chromium 项目），配置 `playwright.config.ts`，测试位于 `e2e/`。
- `webServer` 使用 `npm run dev -- --host 127.0.0.1 --port 4173 --strictPort` 启动，`baseURL` 为 `http://127.0.0.1:4173`，本地复用已有服务，CI 中不复用并开启一次重试。
- 阶段二基线脚本 `e2e/baseline.spec.ts` 验证现有功能：首次进入看板渲染 7 条演示数据与统计、修改默认排序刷新后保留、清空后刷新不回填演示数据、恢复演示数据后恢复 7 条、模拟失败开关可开可关、390px 视口无横向滚动。
- 需求中的“保存失败保留输入并重试”等流程二用例在阶段三模块二落地后补充，依赖 A 修复“模拟接口失败开启后错误态挡住设置页”的缺陷。

## 原因

- Vitest 与 Vite 共享配置与转换管线，启动快、TS 支持好；Testing Library 按用户可见行为断言，适合表单与弹窗组件。
- Playwright 由测试运行器自带浏览器启动能力，用 `webServer` 管理开发服务器，避免脚本依赖手工先开服务。
- 独立 `vitest.config.ts` 降低与 A 的 `vite.config.ts` 冲突概率；只在 `package.json` 增加依赖和脚本。

## 影响与限制

- 阶段三时尚未接入 CI（GitHub Actions），检查依赖本地执行 `npm run lint && npm run format:check && npm run typecheck && npm test && npm run test:e2e`；阶段四 PR #7 已引入 Pages 部署工作流（发布前执行格式、Lint、类型、单测、Chromium E2E 与构建，见 `docs/adr/ADR-005-github-pages-deployment.md`）。
- Playwright 浏览器需本机执行一次 `npx playwright install chromium`。
- 端到端测试只覆盖现有页面基线，模块二相关选择器和流程待阶段三补充；若 A 调整控件可访问名称需同步更新脚本。
- 全仓库格式化提交可能与其他并行改动在 `src/App.tsx`、`src/api/mockApi.ts` 产生冲突，合并前需与 A 约定合入顺序。
