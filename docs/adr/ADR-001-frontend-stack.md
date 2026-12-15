# ADR-001：前端技术栈与数据组织

- 状态：已接受
- 日期：2026-12-15
- 决策人：成员 A、成员 B

## 背景

课程要求交付完整 Web 应用，包含多个共享同一投递记录的模块、合理的数据状态、Mock API、测试、协作留痕和在线部署。团队两人，需要快速启动并保持接口与页面数据一致。

## 候选方案

1. React + Vite + TypeScript，状态由轻量自建 Context/Store 管理。
2. Vue + Vite + TypeScript，使用 Pinia 管理状态。
3. 原生 HTML/CSS/JavaScript，自建模块和状态管理。

## 比较

- React 符合课程推荐，组件生态成熟；Vite 启动/构建轻；TypeScript 可约束共享实体字段；小规模团队可先用轻量 Store，避免过早引入复杂架构。
- Vue/Pinia 也可满足需求，但课程推荐 React，团队希望按组件与共享接口分工，因此本项目暂不采用。
- 原生实现依赖少，但随看板、详情、设置等模块共享状态增长，手工维护组件边界和数据同步成本较高。

## 决策与后果

采用 React + Vite + TypeScript。数据通过 Mock API 统一读写；页面状态采用 Context/轻量 Store，只有在复杂度证明确有需要时再引入额外状态库。首版使用 localStorage 作为 Mock API 持久化，接口和页面解耦，未来可替换服务端。

## 验证

阶段二以单一 Application 类型、统一 Mock API 和多页面共享状态作为验证；阶段三通过单元测试与两条浏览器脚本流程验证状态一致性。
