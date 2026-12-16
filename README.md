# 求职 / 实习投递进度追踪看板

面向正在同时跟进多个岗位的个人求职者和实习生，记录岗位信息、投递进度与下一步行动，帮助用户及时掌握每条投递的状态。

## 项目状态

阶段一至阶段三已完成，阶段四的 GitHub Pages 部署流水线、文档与线上验收也已收尾：PR #6 合并 `ef54413`，PR #8 合并 `9376f35`，PR #7 的部署配置合并 `bc7ff72` 后首次 Actions 运行（run `49818048407`，2026-12-16T14:19:23Z–14:21:18Z）成功发布到 GitHub Pages；成员 B 已在全新浏览器上下文完成线上流程二无痕验收，并补充核验流程一线上路径，证据见 `docs/evidence/online-flow2/`。

## 目标用户与核心场景

- 目标用户：正在申请多个实习或全职岗位的在校生及求职者。
- 核心场景：集中记录岗位；按状态、公司、关键词和日期查找；跟进笔试/面试/Offer 等变化；查看下一步待办。
- 核心业务对象：一条求职/实习投递记录。各模块围绕同一投递记录读写数据。

## 第一版模块与流程

1. 投递看板与列表：查看记录、搜索筛选、排序并查看阶段分布。
2. 岗位详情与投递编辑：新增/编辑岗位、填写备注和下一步安排、更新投递状态。
3. 个人偏好与数据管理：管理排序、列表密度和待办高亮阈值；清空或恢复演示数据。

核心流程一：进入看板 → 新增一条投递记录 → 在列表中找到记录 → 更新状态 → 看板统计同步 → 刷新后数据仍在并显示操作反馈。

核心流程二：从列表打开岗位详情 → 修改状态或下一步安排 → 遇到校验/API 错误时看到提示并保留输入 → 修正或重试成功 → 返回列表后状态和统计同步。

## 技术与工程约定（初稿）

- 前端：React + Vite + TypeScript。适合组件化页面和交互状态管理，工具链轻量，便于课程项目快速启动。
- 数据：首版使用 Mock API；状态管理方案、持久化方式和接口契约将在需求评审后确定。
- 协作：`main` 作为稳定分支；功能通过 `feat/*` 分支和 PR 合并；禁止未经审查直接推送到 `main`。
- 质量：计划配置 ESLint、Prettier、单元测试及浏览器自动化脚本；所有检查结果对应具体 commit 留档。

## 本地启动

使用 `npm install` 安装依赖并生成锁文件，再运行 `npm run dev` 启动开发服务器。使用 `npm run build` 生成生产构建。

## 项目链接

- Git 仓库：https://github.com/Leejing47/application-tracker-dashboard
- 在线演示：<https://leejing47.github.io/application-tracker-dashboard/>

## 构建与部署

项目使用 GitHub Actions 将 `main` 分支构建并发布到 GitHub Pages。发布前会执行格式检查、Lint、类型检查、单元测试、Chromium E2E 和生产构建。仓库 **Settings → Pages → Build and deployment** 的 **Source** 已设为 **GitHub Actions**；2026-12-16 首次部署成功（[Actions run 49818048407](https://github.com/Leejing47/application-tracker-dashboard/actions/runs/49818048407)，部署 commit `bc7ff72`，build 与 deploy 均 `success`），线上页面地址为 <https://leejing47.github.io/application-tracker-dashboard/>。

本地开发仍使用根路径，运行 `npm ci`、`npm run dev`；生产构建命令为 `npm run build`。Node 版本以 `.nvmrc` 和 `package.json` 的 `engines` 为准。

## 团队与分工

- 成员 A：架构与数据流、看板/列表、个人设置与数据管理、路由/API/全局状态、构建部署。
- 成员 B：岗位详情与表单、交互设计、规范和测试设施、项目文档整合。

分工与 v1.0 范围已由全组确认。详细接口见 `docs/api-contract-v1.md`；变更需经双方评审。
