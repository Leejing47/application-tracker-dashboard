# ADR-005：使用 GitHub Pages 发布课程演示站点

- 状态：拟采用，待成员 B 审查及首次线上验收
- 日期：2026-12-16
- 决策人：成员 A；待成员 B 交叉审查

## 背景

课程要求提交可访问的演示地址。应用是 React + Vite 单页应用，仓库位于 GitHub，当前数据由浏览器 localStorage 保存，不依赖服务器端数据库。GitHub Pages 可从仓库发布静态构建产物，符合当前演示范围。

## 决策

由 GitHub Actions 在 `main` 分支更新或手动触发时执行格式、Lint、类型、单元测试和生产构建，然后把 `dist/` 发布到 GitHub Pages。由于项目站点托管在仓库子路径 `/application-tracker-dashboard/`，Vite 只在 Pages 构建时将 `base` 设为该子路径；本地开发仍使用 `/`。首发前由仓库管理员在 Settings → Pages 将 Source 设为 GitHub Actions。

## 考虑过的方案

| 方案 | 优点 | 代价 / 不选原因 |
| --- | --- | --- |
| GitHub Pages + Actions | 与代码仓库和 PR 流程集成；无独立服务器；每次 main 更新可自动构建发布 | 需要正确设置项目子路径并启用 Pages；纯前端数据只保存在单个浏览器 |
| 手动上传静态产物 | 步骤少，适合一次性演示 | 容易漏掉最新提交，缺少自动检查和可追溯发布 |
| 自建服务器/后端 | 可扩展真实 API、账号和共享数据 | 超出当前课程第一版范围，需要额外运维与安全工作 |

## 后果与验证

- 生产站点地址预计为 `https://leejing47.github.io/application-tracker-dashboard/`，需等 Actions 部署成功后确认，不应在成功前作为已上线地址引用。
- 单页路由使用 hash，直接访问子路径并刷新不依赖服务器重写规则。
- 每个用户的数据只在其浏览器中；无账号、多设备同步和集中备份。
- 合入部署配置后检查 Actions 结果；打开站点首页、刷新、执行流程一；成员 B 另行执行流程二并回报结果。验收记录写入 `docs/phase4-deployment-and-handoff.md` 与证据目录。

## 证据

- 工作流：`.github/workflows/deploy-pages.yml`
- Vite 子路径配置：`vite.config.ts`
- 首次部署和线上验收清单：`docs/phase4-deployment-and-handoff.md`
