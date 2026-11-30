---
title: "05. 高阶代码块与语法高亮"
description: "实测 Scalar (@scalar/api-reference 1.85.0) 的静态代码块着色、Diff 补丁展示以及 OpenAPI 独有的多语言 SDK 请求片段面板。"
---

# 05. 高阶代码块与语法高亮（`x-codeSamples` 与自动请求生成）

在接口参考文档领域，代码块不仅是静态文本，更直接与端点参数模型联动。**Scalar 的核心杀手锏是内置 `@scalar/snippetz` + `@scalar/api-client`**：在下方任意 REST 接口右侧面板中，无需手写示例代码即可实时切换 Shell (`curl` / `wget`)、Node.js (`fetch` / `undici`)、Python (`requests` / `httpx`)、Go、Rust、Ruby 等 25+ 种语言的真实调用代码，并支持点击 **Test Request** 打开离线交互调试器！

## 1. 路由解析工具函数（`scripts/resolve-route.ts`）

```ts
export interface RouteContext {
  basePath: string
  slug: string
  cleanUrls: boolean
}

export function resolveRoute(ctx: RouteContext): string {
  const prefix = ctx.basePath.endsWith('/') ? ctx.basePath : `${ctx.basePath}/`
  const normalized = ctx.slug.replace(/^\/+|\/+$/g, '')
  if (!normalized || normalized === 'index') return prefix
  return ctx.cleanUrls ? `${prefix}${normalized}/` : `${prefix}#tag/${normalized}`
}

export const formatDocRoute = resolveRoute
```

## 2. 零外链基准配置（`benchmark.config.json`）

```json
{
  "id": "scalar",
  "routeStyle": "openapi-hash-tag",
  "strictZeroCdn": true,
  "nojekyll": true,
  "markdown": {
    "mathEngine": "katex",
    "diagramEngine": "mermaid",
    "openapiVersion": "3.1.0"
  }
}
```

## 3. 路径穿越守卫补丁（Diff Highlighting）

```diff
 export function mountSubsite(baseDir: string, subPath: string): string | null {
-  const cleanRel = decodeURIComponent(subPath).replace(/\.\./g, '')
-  return `${baseDir}/${cleanRel}`
+  const resolvedBase = path.resolve(baseDir)
+  const target = path.resolve(resolvedBase, decodeURIComponent(subPath).replace(/^\/+/, ''))
+  return target.startsWith(`${resolvedBase}${path.sep}`) ? target : null
 }
```
