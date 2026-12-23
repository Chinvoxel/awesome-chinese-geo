# Contributing to Awesome Chinese GEO

感谢你愿意参与共建中文 GEO（生成式引擎优化）开源生态！为了保证列表与基准数据的高质量、客观性与长期可读性，提交 Pull Request 前请确认以下准则：

## 收录标准

1. **客观中立，拒绝广告腔**：请使用事实性、克制的第三人称语言描述工具或方法，不要出现“全球最强”“颠覆性”“100% 保证排第一”等夸大营销词。
2. **真实可用且可公开验证**：
   - 提交工具：必须可公网正常访问，明确标注覆盖的 AI 引擎与数据采集方式（官方 API / 公开日志 / 其他）。
   - 提交行业基准数据：必须放在 `benchmarks/` 下，采用结构化 JSON，写明测试日期、覆盖引擎与公开可核验的评分口径。
3. **每个 PR 聚焦一件事**：例如新增 1–2 个工具、补充 1 篇技术调研文档，或为 `scripts/check-geo-ready.mjs` 新增 1 条检测规则。

## 本地验证

如果你修改了 `scripts/check-geo-ready.mjs`，请先在 Node >= 20 下本地实测：

```bash
node scripts/check-geo-ready.mjs https://kitohq.com
node scripts/check-geo-ready.mjs https://kitohq.com --json
```
