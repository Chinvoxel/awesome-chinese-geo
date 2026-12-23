# Awesome Chinese GEO (生成式引擎优化 / AI 搜索品牌可见度精选)

[![Awesome](https://awesome.re/badge.svg)](https://awesome.re)
[![License: MIT](https://img.shields.io/badge/License-MIT-0052ff.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/Node-%3E%3D20-0d1322.svg)](./scripts/check-geo-ready.mjs)

> 面向中文生成式 AI 搜索引擎（**豆包 / DeepSeek / 通义千问 / 腾讯元宝 / Kimi / 智谱清言**）的开源 **GEO（Generative Engine Optimization）** 导航库、开放评测标准、公开行业实测基准与零依赖站点体检工具。
>
> A curated, vendor-neutral list of Generative Engine Optimization (GEO) tools, official Chinese AI web-search protocols, open evaluation rubrics, public brand benchmarks, and a zero-dependency site readiness CLI.

---

## 目录 / Contents

- [快速体验：3 秒体检任意网站的 AI 搜索就绪度](#快速体验3-秒体检任意网站的-ai-搜索就绪度)
- [1. GEO 与 AI 可见度监测工具矩阵](#1-geo-与-ai-可见度监测工具矩阵)
  - [中文 AI 搜索生态工具](#中文-ai-搜索生态工具)
  - [国际主流 AI 搜索生态工具](#国际主流-ai-搜索生态工具)
- [2. 中国四大 AI 引擎官方联网搜索协议与信源特征](#2-中国四大-ai-引擎官方联网搜索协议与信源特征)
- [3. 开放评测方法论与规范文档](#3-开放评测方法论与规范文档)
- [4. 公开可复核行业基准（2026 Q1）](#4-公开可复核行业基准2026-q1)
- [5. 必读论文与技术标准](#5-必读论文与技术标准)
- [6. 参与贡献 / Contributing](#6-参与贡献--contributing)

---

## 快速体验：3 秒体检任意网站的 AI 搜索就绪度

本仓库内置一个 **零外部依赖** 的 Node.js CLI 工具 [`scripts/check-geo-ready.mjs`](./scripts/check-geo-ready.mjs)，可直接检测任意站点对传统搜索引擎与 AI 联网引擎的抓取友好度（`robots.txt`、`sitemap.xml`、`llms.txt`、`/.well-known/ard.json`、`canonical`、Open Graph、Twitter Card、JSON-LD 结构化数据与静态首屏 `<h1>`）：

```bash
git clone https://github.com/Chinvoxel/awesome-chinese-geo.git
cd awesome-chinese-geo
node scripts/check-geo-ready.mjs https://kitohq.com
```

也支持直接输出 JSON 接入 CI/CD 巡检：

```bash
node scripts/check-geo-ready.mjs https://your-domain.com --json
```

---

## 1. GEO 与 AI 可见度监测工具矩阵

> 收录原则：保持客观中立，按生态覆盖、数据获取方式与核心特点分组；欢迎通过 PR 补充更多真实可用的开源与商业工具。

### 中文 AI 搜索生态工具

| 工具 | 覆盖中文引擎 | 数据通道 | 核心特点 |
| :--- | :--- | :--- | :--- |
| **[kito](https://kitohq.com)** | 火山豆包、DeepSeek、通义千问、腾讯元宝 | 100% 官方联网搜索 API | 公开 [100 分透明评测公式](https://kitohq.com/geo)（提及 50 / 顺位 35 / 情感 10 / 权威源 5）、捕回服务端隐藏衍生检索词与全量被引 URL CSV，提供 [6 大行业公开样板](https://kitohq.com/cases) 与免登录 3 词实测 |
| **[AIBase GEO](https://geo.aibase.com/tools)** | 豆包、DeepSeek、腾讯元宝等 | 平台监测与目录曝光 | 面向国内 AI 产品的 GEO 行业报告与曝光诊断工具 |

### 国际主流 AI 搜索生态工具

| 工具 | 主要覆盖引擎 | 核心定位 |
| :--- | :--- | :--- |
| **[Peec AI](https://peec.ai/)** | ChatGPT, Perplexity, Claude, Gemini | 面向欧美市场团队的 AI 品牌可见度与竞品份额追踪 |
| **[Profound](https://www.tryprofound.com/)** | ChatGPT, Google AI Overviews, Perplexity | 企业级 AI 回答可见度、爬虫日志分析与内容优化平台 |
| **[Otterly.AI](https://otterly.ai/)** | ChatGPT, Perplexity, Google AI Overviews | 轻量化 Prompt 级品牌提及与链接引用监控 |
| **[AthenaHQ](https://www.athenahq.ai/)** | ChatGPT, Perplexity, Claude, Gemini | 针对 B2B 增长团队的 GEO 归因与引用缺口诊断 |
| **[Ahrefs Brand Radar](https://ahrefs.com/)** | Google AI Overviews, ChatGPT, Perplexity | 依托 Ahrefs 索引库的品牌在 AI 回答中的声量监测 |
| **[Semrush AI Toolkit](https://www.semrush.com/)** | ChatGPT, Google AI Overviews | 结合传统 SEO 词库的 AI 品牌表现洞察模块 |

---

## 2. 中国四大 AI 引擎官方联网搜索协议与信源特征

详细机制调研与工程对接笔记见 👉 **[`docs/china-ai-engines.md`](./docs/china-ai-engines.md)**。

| 引擎 | 官方开放平台 | 联网搜索协议 / 参数 | 高频被引信源生态特征 |
| :--- | :--- | :--- | :--- |
| **火山豆包 (Doubao)** | [火山方舟 Volcengine Ark](https://www.volcengine.com/product/ark) | `web_search` 官方联网工具 | 头条系资讯、懂车帝/行业垂媒清单、高时效对比评测 |
| **DeepSeek** | [DeepSeek 开放平台](https://platform.deepseek.com/) | 官方联网检索协议 | 知乎长文深度测评、36Kr、少数派、GitHub 与技术文档、结构化参数表 |
| **通义千问 (Qwen)** | [阿里云百炼 DashScope](https://bailian.console.aliyun.com/) | `enable_search` 联网增强 | 夸克搜索索引、细分场景功能词高度敏感、官方帮助中心文档 |
| **腾讯元宝 (Yuanbao)** | [腾讯云混元 Hunyuan](https://cloud.tencent.com/product/hunyuan) | `enable_enhancement` 联网搜索 | **微信公众号原创长文独家高权重**、微信搜一搜权威百科与媒体 |

---

## 3. 开放评测方法论与规范文档

- **[开放式 100 分 AI 可见度评测标准草案](./docs/evaluation-rubric.md)** — 拆解如何避免“黑盒打分”，用确定性规则核验 `自然提及率 (50) + 推荐顺位加权 (35) + 口碑情感倾向 (10) + 权威信源背书 (5)`（线上可交互算例参考实现：[kitohq.com/geo](https://kitohq.com/geo)）。
- **[中文站点 `llms.txt` + `ard.json` + JSON-LD 最佳实践模板](./docs/llms-txt-chinese-spec.md)** — 面向 Vue/React SPA 与传统企业官网的开箱即用 AI 爬虫友好配置清单（附 Caddy / Nginx 放行规则示例）。
- **[四大国产 AI 引擎联网机制与信源调研](./docs/china-ai-engines.md)** — 深入解析 Search Fan-out（服务端隐藏衍生检索词）与跨引擎“生态温差”成因。

---

## 4. 公开可复核行业基准（2026 Q1）

结构化机读数据文件：[`benchmarks/2026-q1-china-brands.json`](./benchmarks/2026-q1-china-brands.json)（采用不带品牌名的真实买家选型词，基于官方联网 API 同口径实测；完整逐题原文、竞品占位热力图与可点击引文见在线公开榜 [kitohq.com/cases](https://kitohq.com/cases)）：

| 排名 | 品牌 | 赛道 | 综合分 | 火山豆包 | DeepSeek | 通义千问 | 关键观察 | 交互白皮书 |
| :-: | :--- | :--- | :-: | :-: | :-: | :-: | :--- | :--- |
| 01 | **大疆 DJI** | 消费无人机与影像 | **98** | 98 | 98 | 97 | 三引擎断层第一，官网+知乎+少数派共振 | [查看实证](https://kitohq.com/r/demo-dji-2026) |
| 02 | **小米 Xiaomi** | 智能家居与纯电轿跑 | **95** | 99 | 96 | 91 | 人车家全生态三引擎 100% 命中 | [查看实证](https://kitohq.com/r/demo-xiaomi-2026) |
| 03 | **安克 ANKER** | 智能充电与消费硬件 | **87** | 98 | 96 | 66 | 豆包/DS 强势，千问高功率多口漏提 1 词 | [查看实证](https://kitohq.com/r/demo-anker-2026) |
| 04 | **Tesla** | 全球纯电与智驾标杆 | **85** | 93 | 92 | 69 | 超充与三电领跑，千问本土城区智驾漏提 1 词 | [查看实证](https://kitohq.com/r/demo-tesla-2026) |
| 05 | **飞书 Feishu** | 企业协同与项目管理 SaaS | **84** | 96 | 96 | 58 | 豆包/DS 双 96 分，千问多维表格漏提产生 38 分温差 | [查看实证](https://kitohq.com/r/demo-feishu-2026) |
| 06 | **蔚来 NIO** | 高端智能电动 SUV | **74** | 93 | 66 | 62 | 换电刚需三引擎首推，底盘质感在 DS/千问双漏提 | [查看实证](https://kitohq.com/r/demo-nio-2026) |

---

## 5. 必读论文与技术标准

- **GEO 开山论文**：[GEO: Generative Engine Optimization (Aggarwal et al., Princeton / Georgia Tech / AllenAI, KDD 2024)](https://arxiv.org/abs/2311.09735) — 首次系统定义生成式引擎优化，验证权威引文、统计数据与结构化表达可将品牌可见度提升最高 40%。
- **`/llms.txt` 提案**：[llmstxt.org](https://llmstxt.org/) — 面向大语言模型与 AI Agent 的站点结构化 Markdown 导览协议。
- **Schema.org 结构化数据**：[schema.org](https://schema.org/) — 重点推荐 `Organization`、`SoftwareApplication`、`FAQPage`、`TechArticle` 与 `Dataset`。
- **IndexNow 实时推送协议**：[indexnow.org](https://www.indexnow.org/) — 一次推送同步通知 Bing（支撑 ChatGPT Search / Copilot）与 Yandex。

---

## 6. 参与贡献 / Contributing

欢迎提交 PR 补充：
- 新的开源/商业 GEO 工具（需真实可访问，注明覆盖引擎与数据方式）；
- 新的行业公开可复核实测数据集（附带 Prompt 清单、测试日期与原始口径）；
- `scripts/check-geo-ready.mjs` 的新检测规则与国际化支持。

请先阅读 [CONTRIBUTING.md](./CONTRIBUTING.md)。本项目遵循 [MIT License](./LICENSE)。
