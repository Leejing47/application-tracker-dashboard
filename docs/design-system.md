# 设计系统与公共组件说明（成员 B 维护）

适用分支：`feat/design-system-test-infra`（基于 `feat/phase2-foundation`）
最后更新：2026-12-15

所有颜色、间距、圆角、阴影统一来自 `src/styles/tokens.css`，公共组件位于 `src/components/ui/`，样式集中在 `src/components/ui/ui.css`。页面与模块不要再新增一套颜色或按钮样式，优先组合这些组件。

## 1. 设计 tokens

`src/main.tsx` 已按顺序引入 `styles/tokens.css` 与原有 `style.css`，A 负责的页面可直接使用下列变量。

### 颜色

| 类别 | 变量 | 用途 |
| --- | --- | --- |
| 背景/表面 | `--color-bg`、`--color-surface`、`--color-surface-muted` | 页面底色、卡片、次级区域 |
| 边框 | `--color-border`、`--color-border-strong`、`--color-border-hover` | 分割线、输入框、悬停边框 |
| 文字 | `--color-text`、`--color-text-secondary`、`--color-text-muted` | 标题/正文、次要说明、占位与提示 |
| 主色 | `--color-primary`、`--color-primary-hover`、`--color-primary-active`、`--color-primary-soft`、`--color-primary-contrast` | 主按钮、链接、选中态 |
| 语义色 | `--color-success`、`--color-danger`、`--color-warning`、`--color-info`（各带 `-soft`、`-border`） | 提示条、错误文案、危险操作 |
| 状态色 | `--status-<tone>-bg/fg/border` | 七种投递状态徽标，tone 为 `pending/applied/written/interview/offer/rejected/withdrawn` |
| 遮罩/焦点 | `--color-overlay`、`--color-focus-ring`、`--shadow-focus` | 弹窗遮罩、键盘焦点环 |

状态与 tone 的唯一映射在 `src/components/ui/statusTone.ts`，新增状态时同步修改 `APPLICATION_STATUSES`、`STATUS_TONE` 与 tokens。

### 字体与字号

- 字体：`--font-sans`（界面）、`--font-mono`（编号/代码）；正文行高 `--line-height-normal`（1.6），紧凑标题 `--line-height-tight`（1.25）。
- 字号：`--font-size-xs` 12px、`sm` 14px、`md` 16px、`lg` 18px、`xl` 22px、`2xl` 28px，大标题用 `--font-size-display`（`clamp(30px, 5vw, 48px)`）。
- 字重：`regular` 400、`medium` 500、`semibold` 600、`bold` 700；按钮与字段标题统一 `semibold`。

### 间距、圆角、阴影

- 间距以 4px 为基准：`--space-1` 4px 到 `--space-10` 64px。
- 圆角：`--radius-xs` 6px（小标记）、`sm` 10px（按钮/输入框）、`md` 14px（小屏弹窗/卡片）、`lg` 18px（弹窗/大卡片）、`pill` 999px（状态徽标）。
- 阴影：`--shadow-card` 卡片、`--shadow-popover` 弹窗、`--shadow-focus` 焦点环。
- 控件高度：`--control-height-sm` 32px、`--control-height-md` 40px；内容最大宽度 `--content-max-width` 1000px。

### 响应式断点

媒体查询无法读取 CSS 变量，统一按以下约定书写：

- 移动端 `<= 560px`：弹窗贴底、按钮全宽、表单项单列；
- 平板 `561px–768px`；
- 桌面 `> 768px`：内容居中，最大宽度 1000px。

动效时长用 `--transition-fast`（120ms）/`--transition-base`（180ms），并保留 `prefers-reduced-motion` 降级。

## 2. 公共组件 API

统一从 `src/components/ui/index.ts` 引入：

```tsx
import {
  Button,
  EmptyState,
  InlineNotice,
  LoadingState,
  Modal,
  SelectField,
  StatusBadge,
  TextAreaField,
  TextField,
} from './components/ui';
```

### Button

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `variant` | `'primary' \| 'secondary' \| 'ghost' \| 'danger'` | `'primary'` | 主操作、次操作、弱操作、危险操作 |
| `size` | `'sm' \| 'md'` | `'md'` | 32px / 40px 高度 |
| `loading` | `boolean` | `false` | 显示转圈、禁用点击并设置 `aria-busy` |
| `fullWidth` | `boolean` | `false` | 占满一行（移动端主操作） |
| `type` | 原生属性 | `'button'` | 避免表单里误提交；提交按钮显式传 `type="submit"` |

### TextField / TextAreaField / SelectField

三个字段组件共享这些属性：`label`（必填）、`id`、`hint`、`error`、`required`、`containerClassName`，其余原生属性透传给控件。

- `TextField`：单行输入；`TextAreaField` 额外支持 `rows`（默认 4）；`SelectField` 额外支持 `options: { value, label, disabled? }[]` 与 `placeholder`。
- 有 `error` 时控件设置 `aria-invalid="true"`，错误文案以 `role="alert"` 渲染，`aria-describedby` 指向错误节点；无错误时指向提示节点。
- `required` 使用原生属性，红星由 CSS 伪元素绘制，不会污染可访问名称，`getByLabelText('公司名称')` 可直接命中。

```tsx
<TextField
  label="公司名称"
  required
  value={form.company}
  error={errors.company}
  onChange={(event) => setForm({ ...form, company: event.target.value })}
/>
<SelectField
  label="投递状态"
  value={form.status}
  options={APPLICATION_STATUSES.map((status) => ({ value: status, label: status }))}
  onChange={(event) => setForm({ ...form, status: event.target.value as ApplicationStatus })}
/>
```

### StatusBadge

- `status: ApplicationStatus`，自动匹配 tone、状态底色和圆点；输出 `data-status` 与 `data-tone` 便于测试和样式扩展。
- 覆盖全部 7 种状态，组件测试对枚举做了完整性校验。

### InlineNotice

- `tone: 'success' | 'error' | 'info' | 'warning'`，默认 `info`。
- `error` 使用 `role="alert"`，其余使用 `role="status"`；可选 `title`、`onDismiss`（传入后显示关闭按钮，`aria-label="关闭提示"`）。
- 用于保存成功、接口失败、演示数据重置等全局反馈，替换原先裸 `<p role="status">`。

### Modal

- 属性：`open`、`title`、`description?`、`children?`、`footer?`、`onClose`、`closeOnBackdrop`（默认 `true`）。
- 行为：`role="dialog"` + `aria-modal="true"`，打开时聚焦对话框，Tab 在弹窗内循环，支持 `Esc`、关闭按钮、点击遮罩关闭（可关闭），关闭后恢复原来的焦点与 `body` 滚动。
- 用于“清空全部数据”“恢复演示数据”“删除记录”等二次确认；确认/取消按钮由调用方放在 `footer`，危险操作使用 `Button variant="danger"`。

```tsx
<Modal
  open={confirmOpen}
  title="确认清空数据"
  description="清空后无法恢复，是否继续？"
  onClose={() => setConfirmOpen(false)}
  footer={
    <>
      <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
        取消
      </Button>
      <Button variant="danger" loading={submitting} onClick={handleClear}>
        确认清空
      </Button>
    </>
  }
/>
```

### EmptyState 与 LoadingState

- `EmptyState`：`title`、`description?`、`action?`；输出 `data-testid="empty-state"`，用于空列表/无搜索结果。
- `LoadingState`：`label?`（默认“正在加载…”），`role="status"` + `aria-live="polite"`。

## 3. 无障碍与交互约定

- 表单字段必须使用带 `label` 的字段组件，不写裸 `input` + 旁置文字。
- 所有可点击元素使用原生 `button` / `a`，图标按钮提供 `aria-label`。
- 键盘焦点必须可见，统一使用 `--shadow-focus`，禁止全局 `outline: none` 后不补焦点样式。
- 错误提示与成功提示使用不同语义角色（`alert` / `status`），并放在页面顶部容易被读屏播报的位置。
- 新页面需要响应式：390px 宽度下不得出现横向滚动，弹窗与按钮在 560px 以下按移动端规则展示。

## 4. 成员 A 集成清单（阶段三）

1. `src/main.tsx` 已引入 `tokens.css`；页面样式逐步把硬编码色值替换为变量即可，不改动 `ui.css`。
2. 将现有裸 `<button>`、`<select>`、`<p role="status">` 替换为 `Button`、`SelectField`、`InlineNotice`，列表项可挂 `StatusBadge`。
3. 设置页的“默认排序”下拉目前没有可访问名称，建议改用 `SelectField label="默认排序"`。
4. 为看板、详情、设置页保留稳定的可访问名称或 `data-testid`，B 的端到端脚本依赖这些入口；新增或改名控件前先在群里同步。
5. 需要新增 token 或组件变体时先告知 B，由 B 统一维护 `tokens.css` / `ui.css`，避免两人同时改同一文件。
