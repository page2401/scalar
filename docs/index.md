---
title: "00. Scalar (@scalar/api-reference 1.85.0) OpenAPI 3.1 基准总览"
description: "实测 Scalar (@scalar/api-reference 1.85.0) 在三栏式 OpenAPI 3.1 契约文档、内嵌 GFM 章节描述、多态 oneOf Schema、多语言请求代码与 strictZeroCdn 零外链部署上的表现。"
---

# 00. Scalar (@scalar/api-reference 1.85.0) 基准总览

本子站由独立仓库 [`page2401/scalar`](https://github.com/page2401/scalar) 构建，基于统一 **OpenAPI 3.1.0 规范（`openapi.yaml`）+ 母版派生的六篇 Markdown 描述章节（`docs/*.md`）** 编译输出，在 `https://page.2401.xyz/scalar/` 同源提供 **100% 零外部 CDN（`strictZeroCdn: true`）** 实测参照。

- **核心锁定依赖**：`@scalar/api-reference@1.85.0` · `vue@3.5` · `katex@0.19.1` · `mermaid@12.3.0`
- **架构流派定位**：**新一代交互式 OpenAPI 标杆** —— Vue 3 组合式内核 + 内置 `@scalar/api-client` 在线 HTTP 调试沙盒 + `@scalar/snippetz` 25+ 语言请求代码实时生成 + `⌘K` Fuse.js 模态检索 + 构建期直出 `llms.txt`。

| 基准章节（对应 OpenAPI Tag 锚点） | 实测核心看点 |
| :--- | :--- |
| [01. 专属标注与元数据](#tag/01-annotations) | OpenAPI `description` 内嵌 Markdown 引用块 vs `x-scalar-*` 扩展契约标记 |
| [02. 流程图与时序图](#tag/02-diagrams) | OpenAPI 描述段落内嵌 ```mermaid 架构图与时序图（挂载本地 `mermaid@12.3.0` 渐进渲染） |
| [03. 数学公式排版](#tag/03-math) | 接口速率限制与高斯积分收敛误差公式（挂载本地 `katex@0.19.1` 自动扫描渲染） |
| [04. 目录结构与路由取舍](#tag/04-directory) | 以 `openapi.yaml` 的 `tags` / `paths` 自动生成三栏导航树 (`#tag/<slug>`) 替代传统物理文件夹路由 |
| [05. 高阶代码块与语法高亮](#tag/05-code-blocks) | `@scalar/snippetz` 自动生成多语言 SDK 调用片段 vs `x-codeSamples` |
