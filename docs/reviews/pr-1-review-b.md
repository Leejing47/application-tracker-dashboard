# PR #1 评审意见（成员 B -> 成员 A）

- 评审对象：`feat/phase2-foundation` → `main`（阶段二工程骨架、字段校验、Mock API、ADR-001/002）
- 评审人：成员 B
- 日期：2026-12-15
- 结论：整体结构与冻结的需求一致，建议修复第 1 个问题后合入。

## 1. [高] 模拟接口失败开启后，页面上没有入口把它关掉

位置：`src/App.tsx` 的 `refresh` / 渲染分支

`refresh()` 失败后设置 `error`，而设置页只有在 `!error` 时才渲染：

```tsx
{!loading && page === 'settings' && !error && preferences && (
  <section ...>
    ...
    <input type="checkbox" checked={mockFailures} onChange={...} />
```

错误态只显示“重试读取”按钮。用户一旦在设置页打开“模拟接口失败”，再让任意请求失败（例如切换页面后刷新），就无法进入设置页关闭开关，只能手动清 `localStorage`，流程二的“失败后恢复”演示会卡死。

建议：错误提示区域始终保留失败开关，或让设置页在 `error` 时仍渲染该开关（偏好读取失败时用本地默认值兜底）；同时错误提示里的“重试读取”应保留。

## 2. [中] “待投递”记录绕过 UI 直接调用 API 时，`appliedAt` 不会被校验或清理

位置：`src/domain/applicationValidation.ts`、`src/api/mockApi.ts` 的 `normalizeInput`

`validateApplication` 仅在 `status !== '待投递'` 时校验 `appliedAt`；`normalizeInput` 也只处理了终态时的 `nextActionAt`。因此如果以后导入数据或脚本构造 `{ status: '待投递', appliedAt: 'not-a-date' / 未来日期 }` 提交，会被原样保存，后续转成“已投递”时不会再校验已存在字段。

建议：`normalizeInput` 在状态为待投递时清空 `appliedAt`（或统一校验其合法性），并补一条单测锁住该边界。

## 3. [低] 用文案字符串区分 `DUPLICATE` 错误码比较脆弱

位置：`src/api/mockApi.ts` 的 `validationError`

```ts
throw new MockApiError(message.includes('相同公司') ? 'DUPLICATE' : 'VALIDATION', message);
```

以后只要调整重复提示文案，错误码就会悄悄退化成 `VALIDATION`。建议让 `validateApplication` 返回带错误码的结构，或在保存前单独做一次重复检查并直接抛出 `DUPLICATE`。

## 4. [建议] 设置页下拉缺少可访问名称

位置：`src/App.tsx` 设置页的 `<select>`

“默认排序”是独立的 `<p>`，没有通过 `label` 或 `aria-labelledby` 关联到 `<select>`，读屏和自动化测试都只能按 `combobox` 角色定位。阶段三集成时我会改用公共组件 `SelectField`，建议在此之前先保留现有文案，方便脚本按角色定位。

## 已确认无问题的部分

- 状态流转矩阵与需求一致，终态锁定、`coerceTerminalActionDate` 清理下一步日期符合约定。
- 重复投递仅拦截非终态且编辑时排除自身，符合冻结规则。
- `localStorage` key 带版本号，首次仅按 key 是否存在初始化，清空后刷新不回填演示数据。
- 演示数据日期以当天为基准生成，覆盖 7 种状态。
