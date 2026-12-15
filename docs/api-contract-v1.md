# Mock API 契约 v1.0

状态：成员 A / B 于 2026-12-15 确认。所有页面通过 `src/api/mockApi.ts` 访问数据，不直接读写 localStorage。

## 存储键与实体

应用记录：`jobtrack.applications.v1`，值为 `Application[]`。
偏好设置：`jobtrack.prefs.v1`，值为 `Preferences`。
模拟失败开关：`jobtrack.mock.failures.v1`，值为布尔值。

```ts
type ApplicationStatus =
  | '待投递' | '已投递' | '笔试' | '面试' | 'Offer' | '已拒绝' | '已撤回';

interface Application {
  id: string;
  company: string;
  position: string;
  city: string;
  source: string;
  jobUrl: string;
  appliedAt: string; // YYYY-MM-DD；待投递可为空
  status: ApplicationStatus;
  nextActionAt: string; // YYYY-MM-DD 或空；终态必须为空
  notes: string;
  updatedAt: string; // ISO 时间戳，仅用于记录更新时间，不参与日期比较
}

interface Preferences {
  sortBy: 'nextActionAt' | 'updatedAt';
  density: 'comfortable' | 'compact';
  highlightWithinDays: number; // 0–30，默认 3
}
```

## 校验与业务规则

- `company`、`position` 去首尾空格后必填，各 1–50 字。
- `待投递` 记录的 `appliedAt` 在写入前统一清空；进入其他状态时由状态流转逻辑补充日期或经校验后保存。
- 状态默认“待投递”。状态不是“待投递”时 `appliedAt` 必填且不得晚于浏览器本地今天。
- `city` ≤30 字，`source` ≤20 字，`notes` ≤500 字；`jobUrl` 为空或合法 `http:`/`https:` URL。
- `nextActionAt` 可空；填写时不得早于 `appliedAt`。非终态才允许设置；终态强制清空。
- 日期使用本地 `YYYY-MM-DD`，无 UTC/时区换算。过期下一步标记逾期，但不阻止保存。
- 重复键：公司名与岗位名分别 trim、忽略大小写后拼接。创建/编辑时与其他非终态记录重复则拒绝；编辑排除自身。终态记录不阻止再次投递。
- 状态只可前进，可跳级，不可回退；Offer、已拒绝、已撤回是终态。状态规则在前端和 API 共用同一个校验函数。
- 撤回保留记录并参与统计；删除为不可恢复的物理删除，UI 必须二次确认。

## 方法

| 方法 | 输入 | 成功返回 | 错误/说明 |
| --- | --- | --- | --- |
| `listApplications(filter?)` | `{ query?, status? }` | `Application[]` | 不匹配过滤条件则返回空数组 |
| `getApplication(id)` | id | `Application` | `NOT_FOUND` |
| `createApplication(input)` | 除 `id`、`updatedAt` 外字段；status 可省略 | 新建 `Application` | `VALIDATION`、`DUPLICATE`、`MOCK_FAILURE` |
| `updateApplication(id, input)` | 可更新字段 | 更新后 `Application` | `NOT_FOUND`、`VALIDATION`、`DUPLICATE` |
| `transitionApplication(id, nextStatus)` | id、目标状态 | 更新后 `Application` | `NOT_FOUND`、`INVALID_TRANSITION`、`MOCK_FAILURE` |
| `deleteApplication(id)` | id | `{ success: true }` | `NOT_FOUND`；调用前 UI 二次确认 |
| `getPreferences()` | 无 | `Preferences` | 未初始化时使用默认值 |
| `updatePreferences(patch)` | 部分偏好 | `Preferences` | 超范围阈值为 `VALIDATION` |
| `clearApplications()` | 无 | `{ success: true }` | 写入 `[]`，刷新不重新 seed |
| `restoreDemoData()` | 无 | `Application[]` | 恢复 7 条样例并重置默认偏好 |
| `setMockFailures(enabled)` | boolean | `{ enabled }` | 本地即时设置，不经过受故障开关影响的请求链 |

错误统一为 `MockApiError`，含稳定的 `code` 和面向用户的中文 `message`。字段校验返回结构化 `{ code, message }`，重复校验使用 `DUPLICATE`，不依赖提示文案判断。预期代码：`VALIDATION`、`DUPLICATE`、`NOT_FOUND`、`INVALID_TRANSITION`、`MOCK_FAILURE`、`STORAGE`。

## 初始化、延迟与故障注入

- 仅当 `jobtrack.applications.v1` 的 key 不存在时初始化 7 条样例，覆盖全部状态；日期相对当日生成。
- key 存在且值为空数组时保持空列表，绝不自动补样例。
- 默认请求延迟 250–450ms。失败开关开启时，读写业务请求均返回 `MOCK_FAILURE`；开关本身通过本地控制操作即时修改，确保能关闭。
- localStorage 解析、写入失败统一转为 `STORAGE`，不得静默吞掉错误。

## 前端职责

表单在提交前给出字段级提示；API 返回的业务错误需展示可理解提示。更新/状态变更成功后重新读取共享数据，使列表、详情和统计一致。设置页的清空/恢复按钮均需确认弹窗。终态记录禁用下一步日期编辑。
