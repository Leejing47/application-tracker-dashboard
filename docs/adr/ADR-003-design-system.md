# ADR-003：设计 tokens 与公共组件方案

- 状态：已采纳
- 决策人：成员 B
- 日期：2026-12-15
- 相关模块：模块二（岗位详情、表单与状态流转）、模块一/三的展示组件复用

## 背景

阶段二 A 已搭好看板、设置页与 Mock API 骨架，页面样式写在 `src/style.css` 中，控件为裸 `button`/`select`，缺少统一的颜色、状态徽标、表单错误态、弹窗和反馈组件。成员 B 阶段三要实现的表单、详情与状态流转需要一致的交互、可访问性和可测标识，同时要避免与 A 同时修改同一份样式产生冲突。

## 决策

1. 使用 CSS 自定义属性（`src/styles/tokens.css`）定义颜色、状态色、字体、字号、间距、圆角、阴影、控件高度与动效；组件样式集中在 `src/components/ui/ui.css`，禁止在组件中写死颜色和间距。
2. 不引入第三方组件库（Ant Design / MUI / Tailwind 等），手写轻量组件并放在 `src/components/ui/`：`Button`、`TextField`、`TextAreaField`、`SelectField`、`Field`、`StatusBadge`、`InlineNotice`、`Modal`、`EmptyState`、`LoadingState`。
3. 字段组件统一封装 `label`、`hint`、`error`、`required` 与 `aria-invalid`/`aria-describedby`；错误文案使用 `role="alert"`，成功提示使用 `role="status"`。
4. 状态徽标复用领域枚举 `ApplicationStatus`，tone 映射集中在 `statusTone.ts`，并通过 `data-status`/`data-tone` 暴露给测试。
5. `Modal` 实现基础可访问性：`role="dialog"`、`aria-modal`、初始聚焦、Tab 循环、`Esc` 与遮罩关闭、关闭后恢复焦点与页面滚动。
6. 响应式以 560px/768px 为界，移动端弹窗贴底、按钮全宽；样式支持 `prefers-reduced-motion`。
7. 在 `src/main.tsx` 中全局引入 `tokens.css`，A 的原有样式保持不变，后续由 A 逐步替换为 token。

## 原因

- 课程要求体现交互完整、状态清晰与可访问性，自研 tokens 和公共组件可以把规则沉淀为可测试的代码，也便于写进设计/工程说明。
- 组件库会引入额外依赖和学习成本，且难以在课程验收中说明自己的设计决策；本项目页面规模不需要。
- tokens + 少量组件与 A 的角色边界清晰：B 维护 `src/styles/` 和 `src/components/ui/`，A 维护 `src/App.tsx`、`src/api/`、`src/domain/`，减少同文件冲突。
- 与领域状态枚举绑定，保证新增状态时 UI 不会漏掉文案或颜色，单测可做完整性断言。

## 影响与限制

- `Modal` 未使用 Portal，当前直接渲染在页面根内；若后续出现 `overflow: hidden` 或层叠上下文冲突，再引入 `createPortal`。
- 当前没有完整的表单级状态管理，字段组件保持受控写法，由调用方（阶段三的表单组件）管理表单值与校验错误。
- 切换主题或暗色模式不在范围内，但颜色已全部变量化，后续只需覆盖 token。
- 新增组件或 token 需由 B 统一维护，避免模板样式扩散。
