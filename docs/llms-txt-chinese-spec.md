# 中文站点 AI 爬虫与 GEO 技术底座最佳实践清单

> 许多中文 SaaS 与品牌官网采用 Vue / React 纯前端 SPA，极易在百度爬虫、社交分享抓取器与大模型联网检索中变成一片 `<div id="app"></div>` 空白。本文提供一套低成本、零 SSR 重构负担的开箱模板。

## 1. 根目录 `/llms.txt` 标准模板

放置于 `https://your-domain.com/llms.txt`（UTF-8 Markdown）：

```markdown
# 你的品牌名

> 一句话说清核心定位、适用人群与差异化能力（避免空洞口号，直接给事实）。

## 核心页面
- [官网首页](https://your-domain.com/): 核心产品介绍与免费体验入口
- [价格方案](https://your-domain.com/pricing): 透明定价、版本差异与交付方式
- [公开案例库](https://your-domain.com/cases): 可核验的行业实测案例与数据指标
- [方法论指南](https://your-domain.com/geo): 评测口径、技术文档与常见问题

## 核心事实与公开指标
- 覆盖范围 / 支持协议 / 定价区间（清晰列出具体数字与专有名词，便于 LLM 精准引用）
```

## 2. `/.well-known/ard.json`（AI Resource Discovery 清单）

```json
{
  "specVersion": "1.0",
  "host": {
    "displayName": "你的品牌名",
    "documentationUrl": "https://your-domain.com/llms.txt"
  },
  "entries": [
    {
      "identifier": "urn:air:your-domain.com:docs:overview",
      "displayName": "产品官方概览",
      "type": "text/markdown",
      "url": "https://your-domain.com/llms.txt",
      "description": "核心能力、覆盖场景与公开定价说明。",
      "representativeQueries": [
        "你的品牌是什么产品？解决什么问题？",
        "你的品牌和竞品有什么区别？定价如何？"
      ]
    }
  ]
}
```

## 3. SPA 静态预渲染 + `robots.txt` + `sitemap.xml` 避坑指南

1. **初始 HTML 必须包含 `<h1>` 与核心语义摘要**：无需把现有 Vue/React SPA 推倒重构为重型 SSR，只需在构建后为重点公开路由（`/`、`/pricing`、`/cases`、`/geo` 等）生成独立 `index.html`，注入专属 `<title>`、`<meta name="description">`、`<link rel="canonical">`、Open Graph（1200×630 PNG，**注意微信/飞书/X 均不识别 SVG 作为 `og:image`**）与合法 JSON-LD，并在挂载节点内放置紧凑语义首屏 HTML 快照。
2. **精确保护私密路由，避免一刀切误杀公开案例**：
   - 公开样板路由放行收录并写入 `sitemap.xml`；
   - 用户私密/白标分享路由同时配置 `robots.txt` `Disallow` + HTTP 响应头 `X-Robots-Tag: noindex, nofollow` + `<meta name="robots" content="noindex, nofollow">` 三重防线。
3. **Caddy v2 路由优先级避坑**：同级多个 `handle` 块中，单路径前缀 `handle /r/*` 会被 Caddy `sortRoutes` 排在多路径命名 matcher 之前。如需放行 `/r/` 下指定公开案例同时对其余 `/r/*` 加 `noindex`，必须合并为单一外层 `handle /r/*` 并在内部互斥嵌套：

```caddyfile
@public_reports path /r/demo-case-1 /r/demo-case-1/
handle /r/* {
  root * /var/www/site
  header Cache-Control "no-cache"

  handle @public_reports {
    try_files {path} {path}/index.html /index.html
    file_server
  }

  handle {
    header X-Robots-Tag "noindex, nofollow"
    try_files {path} {path}/index.html /index.html
    file_server
  }
}
```

## 4. 一键自检你的站点

配置完成后，直接使用本仓库内置的零依赖检测工具验证是否拿到 100/100 满分：

```bash
node scripts/check-geo-ready.mjs https://your-domain.com
```
