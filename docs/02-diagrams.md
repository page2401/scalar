---
title: "02. 流程图与时序图 (Mermaid)"
description: "实测在 Scalar (@scalar/api-reference 1.85.0) 的 OpenAPI Tag 描述中内嵌流程图、时序图与状态机，并通过本地 mermaid@12.3.0 完成零外链渲染。"
---

# 02. 流程图与时序图（OpenAPI 契约编译流水线）

OpenAPI 渲染引擎原生聚焦数据模型树，不内置重型客户端绘图运行时；本子站在宿主壳层按需挂载本地 `vendor/mermaid.min.js`（`mermaid@12.3.0`），在 Scalar Vue 3 完成 DOM 挂载后自动将 `language-mermaid` 代码块升级为可随亮暗主题联动的矢量 `<svg>`：

## 1. OpenAPI 单源派生双引擎拓扑图（Flowchart）

```mermaid
flowchart LR
    Spec["openapi.yaml + docs/*.md"] --> Builder["scripts/build.mjs"]
    Builder --> Json["dist/openapi.json"]
    Json --> ScalarUI["Scalar v1.85 (Vue 3 + API Client)"]
    Json --> RedocUI["Redoc v3.2 (React + Three-Panel Schema)"]
```

## 2. 接口调试与多方言转换调用时序（Sequence Diagram）

```mermaid
sequenceDiagram
    autonumber
    actor Dev as 开发者 / AI Agent
    participant UI as Scalar Try-it Client
    participant API as POST /v1/convert
    Dev->>UI: 选择源方言 gfm 与目标方言 markdoc
    UI->>API: 发送 JSON 请求体 (sourceDialect, targetDialect, markdown)
    API-->>UI: 返回 200 OK (output + rulesApplied + diffStats)
```

## 3. 子站零外链门禁状态机（State Diagram）

```mermaid
stateDiagram-v2
    [*] --> Bundled: 合并 openapi.yaml 与章节 Markdown
    Bundled --> Audited: 扫描清零 Google Fonts / 遥测外链
    Audited --> Verified: Playwright strictZeroCdn 校验通过
    Verified --> [*]
```
