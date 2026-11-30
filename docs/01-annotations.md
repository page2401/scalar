---
title: "01. 专属标注与元数据"
description: "实测 Scalar (@scalar/api-reference 1.85.0) 在 OpenAPI Info/Tag 元数据头、引用提示框、HTML <details> 折叠块与原始 GFM Alert 直通上的表现。"
---

# 01. 专属标注与元数据（OpenAPI `info` / `tags` 契约模型）

不同于传统 Markdown SSG 在每篇文件顶部书写自由格式的 YAML Frontmatter，**Scalar (@scalar/api-reference 1.85.0) 的元数据受控于严格的 OpenAPI 3.1 Schema**：站点标题、语义版本号（`version: 1.0.0`）、许可证、服务端地址（`servers`）与权限方案（`securitySchemes`）全部在根级 `openapi.yaml` 中强类型声明。

## 1. 提示框方言表达（OpenAPI Markdown `description`）

OpenAPI 3.1 规范规定 `description` 字段采用 CommonMark 语法。Scalar 内置增强型 GFM 解析器，支持标准引用块告警语义与内联 HTML 容器：

> **NOTE · 接口幂等性说明**：`GET /v1/sites` 与 `GET /v1/benchmarks/search` 均为纯只读无副作用端点，客户端可安全开启边缘缓存。

> **TIP · 零外链字体建议**：调用 `createApiReference` 时显式声明 `withDefaultFonts: false` 与 `telemetry: false`，即可彻底阻断默认字体与遥测外链请求。

> **WARNING · 破坏性字段变更预警**：当响应体 `oneOf` 鉴别器 `mode` 为 `"spa"` 时，`coldBuildMs` 恒为极小静态拷贝耗时，切勿与全量编译型 SSG 直接横向混排。

## 2. 折叠详情块（原生 HTML `<details>` 兼容性）

<details>
<summary>点击展开：查看 OpenAPI 3.1 相比传统 Markdown Frontmatter 的治理优势</summary>

1. **前后端单源契约（Single Source of Truth）**：同一份 `openapi.yaml` 既能渲染三栏交互文档，又能生成客户端 TypeScript/Python SDK 与 Mock 服务；
2. **字段级强校验**：每个请求参数与响应字段均具备 `type`、`format`、`enum`、`minimum` 等 JSON Schema 2020-12 约束。

</details>

## 3. 母版原始 GFM Alert 直通测试

> [!NOTE]
> 这是一段未做改写的标准 GitHub `> [!NOTE]` 引用块，用于对比 OpenAPI 内嵌 Markdown 渲染器与原生 GFM 的解析边界。
