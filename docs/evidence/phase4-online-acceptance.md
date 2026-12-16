# 阶段四线上部署与验收记录

## 部署信息

- 站点：[https://leejing47.github.io/application-tracker-dashboard/](https://leejing47.github.io/application-tracker-dashboard/)
- 部署 commit：`bc7ff726a6796743748d04b2d1b794a1bf966b96`（PR #7 merge commit）
- GitHub Actions：[Build and deploy to GitHub Pages #49818048407](https://github.com/Leejing47/application-tracker-dashboard/actions/runs/49818048407)
- 运行结果：`completed / success`，2026-12-16 14:19–14:21 UTC
- 线上主页 HTTP HEAD：200

## A：线上流程一

- 结果：通过
- 时间：2026-12-16 14:33 UTC（22:33 Asia/Shanghai）
- 浏览器：隔离 headless Chromium `160.0.8195.19`；独立 browser context，不访问或改动用户日常浏览器的 localStorage。
- 测试记录：`OnlineSmoke1797431581218`（仅在隔离上下文中创建；context 关闭后数据自动丢弃）
- 检查：站点 HTTP 200 和看板可见；创建投递记录；看板列表及待投递统计同步；进入详情将状态改为“已投递”；已投递统计同步；刷新后记录仍显示。
- 结果：全部通过。执行记录由在线 Playwright 脚本输出，完整上下文关闭后不保留测试数据。

## B：线上流程二

- 结果：成员 B 报告全部通过；原始截图/JSON 尚未进入当前仓库 checkout。
- 浏览器与视口：全新 Chromium browser context（无本地存储），1280×900；具体 Chromium 版本和执行时间待 B 在归档记录中补充。
- 控制台错误：0；页面异常：0。
- B 报告的验证步骤：
  1. 打开线上看板，显示 7 条演示记录和 7 种状态统计。
  2. 在设置页开启“模拟接口失败”，显示开启提示。
  3. 编辑“远山网络”记录并提交，出现模拟失败提示；备注保留并显示“重试保存”。
  4. 关闭失败开关，显示关闭提示。
  5. 返回记录，草稿恢复；重新提交成功，显示“投递记录已更新”。
  6. 将状态更新为“面试”；回看板后记录显示“面试”，对应统计为 2。
  7. 刷新后列表、统计和备注保留。
  8. 恢复演示数据成功，显示 7 条记录；“远山网络”回到“已投递”，失败开关关闭。
- B 声明原始证据包括 `docs/evidence/online-flow2/` 下 11 张步骤截图（`01-board-loaded.png` 至 `11-restored-demo-board.png`）和 `acceptance-*.json`。当前仓库未检出该目录；归档前需由 B 推送这些文件，并核对 JSON 与截图对应同一次验收。

## 收尾状态

- [x] 部署工作流成功并发布到 GitHub Pages
- [x] A 线上流程一通过
- [x] B 报告线上流程二通过
- [ ] B 原始截图和 JSON 证据入仓并核对
- [ ] 将最终线上地址、部署 commit 和 Actions run 链接同步到两份个人报告
