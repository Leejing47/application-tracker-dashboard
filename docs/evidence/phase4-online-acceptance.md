# 阶段四线上部署与验收记录

## 部署信息

- 站点：<https://leejing47.github.io/application-tracker-dashboard/>
- 部署 commit：`bc7ff726a6796743748d04b2d1b794a1bf966b96`（PR #7 merge commit）
- GitHub Actions：[Build and deploy to GitHub Pages #49818048407](https://github.com/Leejing47/application-tracker-dashboard/actions/runs/49818048407)
- 运行结果：`completed / success`，2026-12-16 14:19–14:21 UTC（build 与 deploy 均成功，deployment id `8602464694`）
- 线上主页 HTTP HEAD：200；`dist` 静态资源前缀为 `/application-tracker-dashboard/assets/`

## A：线上流程一

- 结果：通过
- 时间：2026-12-16 14:33 UTC（22:33 Asia/Shanghai）
- 浏览器：隔离 headless Chromium `160.0.8195.19`；独立 browser context，不访问或改动用户日常浏览器的 localStorage。
- 测试记录：`OnlineSmoke1797431581218`（仅在隔离上下文中创建；context 关闭后数据自动丢弃）
- 检查：站点 HTTP 200 和看板可见；创建投递记录；看板列表及待投递统计同步；进入详情将状态改为“已投递”；已投递统计同步；刷新后记录仍显示。
- 结果：全部通过。执行记录由在线 Playwright 脚本输出，完整上下文关闭后不保留测试数据。

## B：线上流程二（主验收）

- 结果：通过（9 步全部通过）
- 时间：2026-12-16 14:22 UTC 完成（`acceptance-log.json` 记录 `finishedAt` 为 `2026-12-16T14:22:37.958Z`）
- 环境：Windows / Node v22.22.2 / Playwright 1.66.0 + Chromium `160.0.8195.19`；全新 Chromium browser context（无本地存储、等价无痕），视口 1280×900，`zh-CN`。
- 控制台错误：0；页面异常：0。
- 验证步骤：
  1. 打开线上看板，显示 7 条演示记录和 7 种状态统计（待投递、已投递、笔试、面试、Offer、已拒绝、已撤回各 1）。
  2. 在设置页开启“模拟接口失败”，显示开启提示。
  3. 编辑“远山网络”记录并提交，出现模拟失败提示；备注保留并显示“重试保存”。
  4. 关闭失败开关，显示关闭提示。
  5. 返回记录，草稿恢复；重新提交成功，显示“投递记录已更新”，备注已展示。
  6. 将状态更新为“面试”，提示“状态已更新为 面试”。
  7. 返回看板核对同步：列表显示“面试”，面试统计为 2。
  8. 刷新后持久化：面试统计仍为 2，备注在详情页仍可见。
  9. 恢复演示数据成功：记录数 7；“远山网络”恢复“已投递”，失败开关关闭。
- 原始证据：`docs/evidence/online-flow2/` 下流程二 11 张步骤截图（`01-board-loaded.png` 至 `11-restored-demo-board.png`）与 `acceptance-log.json`（含 9 步明细、截图清单、`consoleErrors=[]`、`pageErrors=[]`），均来自同一次验收执行。

## B：补充流程一（新增与校验路径）

- 结果：通过（8 步全部通过）
- 时间：2026-12-16 14:33 UTC 完成（`flow1-log.json` 记录 `finishedAt` 为 `2026-12-16T14:33:55.834Z`）
- 环境：与流程二相同的全新 Chromium 上下文（1280×900，`zh-CN`）；控制台错误 0、页面异常 0。
- 验证步骤：
  1. 打开线上看板，显示 7 条记录。
  2. 新增表单缺少岗位名称提交，显示“请填写岗位名称”，公司名称输入保留。
  3. 补全提交成功，提示“投递记录已创建”，详情与备注展示。
  4. 看板列表与统计同步：新增记录显示“待投递”，待投递统计为 2。
  5. 详情页将状态更新为“已投递”，状态徽章更新。
  6. 返回看板同步：列表显示“已投递”，已投递统计为 2。
  7. 刷新持久化：刷新后列表状态与详情备注保留。
  8. 恢复演示数据：记录数 7，新增测试记录已清除。
- 原始证据：`docs/evidence/online-flow2/` 下流程一 8 张步骤截图（`12-new-validation.png` 至 `19-restored-demo-board.png`）与 `flow1-log.json`。

## 收尾状态

- [x] 部署工作流成功并发布到 GitHub Pages（run `49818048407`）
- [x] A 线上流程一通过
- [x] B 线上流程二（9 步）与补充流程一（8 步）全部通过
- [x] B 原始截图与 JSON 证据入仓并核对（`docs/evidence/online-flow2/`，随 PR #9 合入 `main` `233929a`）
- [x] 最终线上地址、部署 commit 与 Actions run 链接已同步到两份个人报告与项目文档
