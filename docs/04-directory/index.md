---
title: "04. 目录结构与路由取舍"
description: "剖析 Scalar (@scalar/api-reference 1.85.0) 以 openapi.yaml 的 tags / paths / x-tagGroups 驱动导航树，区别于传统文件系统目录路由的工程取舍。"
---

# 04. 目录结构与路由取舍（Schema 契约树 vs 物理文件夹树）

与 VitePress、Starlight 或 Hugo 扫描物理 `.md` 文件夹生成 URL 截然不同，**OpenAPI 文档引擎的侧边栏完全由数据契约（`openapi.yaml`）驱动**：

1. **导航树生成机制**：Scalar 解析 `openapi.yaml` 中的 `tags` 与 `x-tagGroups`，自动在左栏构建可折叠的章节导览与 `GET` / `POST` 彩色方法徽章树，并通过 `#tag/<slug>` Hash 锚点实现零刷新定位。
2. **源码模块化方案**：虽然最终交付给浏览器的是合并后的 `openapi.json`，但工程源码仓库依然将长篇文字拆分为 `docs/01-annotations.md` 至 `docs/05-code-blocks.md`（含 `docs/04-directory/nested/` 子模块文档），在 `scripts/build.mjs` 构建阶段无损注入对应 Tag 的 `description`，兼顾 Git 协作可读性与单文件 Schema 完整性。
3. **静态部署约束**：产物根目录统一生成 `.nojekyll`（`nojekyll`）标记并锁定 `strictZeroCdn: true`，无论挂载在根域名还是 `/scalar/` 二级子路径均可零配置运行。
