# 阶段二 B 侧质量基线日志

- 日期：2026-12-15
- 分支：`feat/design-system-test-infra`（PR #1 合并后已 rebase 到 `main`，基线提交 `4ed1d07`）
- 提交：`style: apply prettier baseline formatting`、`feat: add design system, quality tooling and phase two tests`
- 环境：Windows / Node v26.13.0 / npm 11.20.0 / Playwright Chromium 160.0.8195.19
- 说明：以下均为本地实际执行结果，对应 rebase 到最新 `main` 后的同一份代码状态。

## 1. 格式化与静态检查

```text
> npm run format:check
> prettier --check .
Checking formatting...
All matched files use Prettier code style!

> npm run lint
> eslint .

> npm run typecheck
> tsc --noEmit
```

- `format:check`、`lint`、`typecheck` 均无输出错误，退出码 0。
- 建立基线时执行过一次 `prettier --write .`，对 A 的阶段二文件产生纯格式改动；建议作为独立提交审查。
- ESLint 配置中暂关闭 `react-hooks/set-state-in-effect`，原因见 `docs/adr/ADR-004-quality-tooling.md`。

## 2. 单元测试（Vitest + Testing Library）

```text
> npm test
> vitest run

 ✓ src/components/ui/StatusBadge.test.tsx (8 tests)
 ✓ src/components/ui/FeedbackStates.test.tsx (3 tests)
 ✓ src/components/ui/InlineNotice.test.tsx (3 tests)
 ✓ src/components/ui/Button.test.tsx (3 tests)
 ✓ src/components/ui/FormFields.test.tsx (5 tests)
 ✓ src/components/ui/Modal.test.tsx (5 tests)

 Test Files  6 passed (6)
      Tests  27 passed (27)
```

## 3. 端到端测试（Playwright）

```text
> npm run test:e2e
> playwright test

Running 5 tests using 5 workers

  ok 1 [chromium] › e2e\baseline.spec.ts › 修改默认排序后刷新页面仍保留偏好
  ok 2 [chromium] › e2e\baseline.spec.ts › 首次进入看板展示演示数据与状态统计
  ok 3 [chromium] › e2e\baseline.spec.ts › 清空数据后刷新不回填演示数据，恢复演示数据后重新出现 7 条记录
  ok 4 [chromium] › e2e\baseline.spec.ts › 模拟接口失败开关可以开启并关闭
  ok 5 [chromium] › e2e\baseline.spec.ts › 页面可响应移动端视口且无横向滚动

  5 passed (10.4s)
```

- `webServer` 自动启动 `npm run dev -- --host 127.0.0.1 --port 4173 --strictPort`，无需手工开服务。
- 首次执行前需安装浏览器：`npx playwright install chromium`（会一并获取 Chromium 与 Chrome Headless Shell）。
- 首轮失败过一次：清空数据后页面同时存在“操作反馈 status”和“加载中 status”，`getByRole('status')` 触发 strict mode 冲突；已改为按文案过滤后断言可见，5 条全部通过。
- “模拟接口失败开启后进入错误态”路径未写入基线脚本，原因见 `docs/reviews/pr-1-review-b.md`，待 A 修复后由阶段三流程二用例覆盖。

## 4. 生产构建

```text
> npm run build
> tsc --noEmit && vite build

✓ 33 modules transformed.
dist/index.html                 0.48 kB │ gzip:  0.34 kB
dist/assets/index-*.css         3.70 kB │ gzip:  1.48 kB
dist/assets/index-*.js        236.86 kB │ gzip: 74.82 kB
✓ built in 886ms
```

## 5. 结论

- 静态检查、单元测试、E2E 基线、生产构建全部通过，可作为阶段二 B 侧验收与后续阶段三回归基线。
- A 的 PR #1（含评审问题修复 `e122e81`）已合并到 `main`（`4ed1d07`），B 分支已 rebase 到该提交并重新通过全部检查。
- 新增 `.gitattributes` 统一 LF，避免 Windows 下 `core.autocrlf` 与 Prettier `endOfLine: lf` 冲突导致 `format:check` 失败。
