---
title: "03. 数学公式排版 (LaTeX)"
description: "实测在 Scalar (@scalar/api-reference 1.85.0) 的接口配额与算法章节中通过本地 KaTeX 0.19.1 渲染行内与块级数学公式。"
---

# 03. 数学公式排版（令牌桶限流与高斯积分模型）

在量化金融、机器学习推理与科学计算 API 文档中，接口说明常需精确表达数学模型。本子站集成同源 `vendor/katex/`（`katex@0.19.1` + 本地 `.woff2` 字体），零外部请求支持行内公式与多行推导。

## 1. 行内公式与中英文混排基线

设接口令牌桶容量为 $B$，恒定补充速率为 $r\,\text{tokens/s}$，则在时间窗口 $\Delta t$ 内允许的最大突发请求数满足 $N(\Delta t) \le B + r \cdot \Delta t$，且字面量价格符号如 \$0.02 / 1K tokens 不会被误解析。

## 2. 高斯积分与黎曼中点收敛阶（`aligned`）

$$
\begin{aligned}
I &= \int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi} \approx 1.7724538509 \\
E_N &= \left| \sum_{k=0}^{N-1} e^{-x_k^2}\,\Delta x - \sqrt{\pi} \right| = \mathcal{O}\!\left(\Delta x^2\right)
\end{aligned}
$$

## 3. 状态转移矩阵（`bmatrix`）与分段退避策略（`cases`）

$$
\mathbf{T} = \begin{bmatrix}
1 - \alpha & \alpha \\
\beta & 1 - \beta
\end{bmatrix}, \qquad
\tau(k) = \begin{cases}
\tau_0 \cdot 2^k, & 0 \le k < 5 \\
\tau_{\max}, & k \ge 5
\end{cases}
$$
