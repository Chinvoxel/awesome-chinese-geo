#!/usr/bin/env node
/**
 * @file scripts/check-geo-ready.mjs
 * @description 零外部依赖的中文站点 GEO（AI 搜索引擎友好度）与 SEO 技术底座体检 CLI
 *
 * 用法：
 *   node scripts/check-geo-ready.mjs https://kitohq.com
 *   node scripts/check-geo-ready.mjs https://example.com --json
 */

const USER_AGENT =
  'Mozilla/5.0 (compatible; ChineseGeoReadyBot/1.0; +https://github.com/Chinvoxel/awesome-chinese-geo)';
const DEFAULT_TIMEOUT_MS = 12_000;

/**
 * 标准化输入域名为规范 Origin
 * @param {string} raw - 用户传入的域名或 URL
 * @returns {string}
 */
function normalizeOrigin(raw) {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error('请传入待检测站点 URL，例如：node scripts/check-geo-ready.mjs https://kitohq.com');
  }
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const parsed = new URL(withScheme);
  return `${parsed.protocol}//${parsed.host}`;
}

/**
 * 带超时保护的 HTTP GET 请求
 * @param {string} url
 * @returns {Promise<{ ok: boolean, status: number, text: string, contentType: string, error?: string }>}
 */
async function safeFetch(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,application/xml,text/plain,application/json,*/*' },
    });
    const text = await res.text();
    return {
      ok: res.ok,
      status: res.status,
      text,
      contentType: res.headers.get('content-type') || '',
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      text: '',
      contentType: '',
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * 解析 HTML 中的关键 SEO / OG / JSON-LD / 语义标签
 * @param {string} html
 */
function inspectHtml(html) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : '';

  const descMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
  const description = descMatch ? descMatch[1].trim() : '';

  const canonicalMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  const canonical = canonicalMatch ? canonicalMatch[1].trim() : '';

  const ogImageMatch =
    html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
  const ogImage = ogImageMatch ? ogImageMatch[1].trim() : '';

  const twitterCardMatch =
    html.match(/<meta[^>]+name=["']twitter:card["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:card["']/i);
  const twitterCard = twitterCardMatch ? twitterCardMatch[1].trim() : '';

  const jsonLdBlocks = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  let validJsonLdCount = 0;
  for (const block of jsonLdBlocks) {
    try {
      JSON.parse(block[1]);
      validJsonLdCount += 1;
    } catch {
      // 忽略语法错误块，由外层计分反映
    }
  }

  const hasH1 = /<h1\b[^>]*>[\s\S]*?<\/h1>/i.test(html);
  const robotsNoindex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html);

  return {
    title,
    description,
    canonical,
    ogImage,
    twitterCard,
    validJsonLdCount,
    hasH1,
    robotsNoindex,
  };
}

/**
 * 对指定站点执行 100 分制 GEO 就绪度检测
 * @param {string} targetInput
 */
export async function auditGeoReadiness(targetInput) {
  const origin = normalizeOrigin(targetInput);
  const [homeRes, robotsRes, sitemapRes, llmsRes, ardRes] = await Promise.all([
    safeFetch(`${origin}/`),
    safeFetch(`${origin}/robots.txt`),
    safeFetch(`${origin}/sitemap.xml`),
    safeFetch(`${origin}/llms.txt`),
    safeFetch(`${origin}/.well-known/ard.json`),
  ]);

  const htmlInfo = homeRes.ok ? inspectHtml(homeRes.text) : null;
  const checks = [];

  const pushCheck = (id, label, weight, passed, detail, advice) => {
    checks.push({
      id,
      label,
      weight,
      earned: passed ? weight : 0,
      passed,
      detail,
      advice: passed ? '' : advice,
    });
  };

  pushCheck(
    'home_reachable',
    '首页 HTTPS 可达且未拦截收录',
    10,
    homeRes.ok && !htmlInfo?.robotsNoindex,
    homeRes.ok
      ? `HTTP ${homeRes.status}${htmlInfo?.robotsNoindex ? '（⚠️ 检测到 noindex）' : ''}`
      : `请求失败 (${homeRes.error || homeRes.status})`,
    '确保首页返回 200 OK 且未错误配置 meta robots noindex。',
  );

  pushCheck(
    'ssr_semantic_h1',
    '首屏静态 HTML 含 <h1> 语义快照（抗 SPA 空壳）',
    15,
    Boolean(htmlInfo?.hasH1),
    htmlInfo?.hasH1 ? '检测到静态 <h1> 标题' : '未在初始 HTML 检测到 <h1>（纯 SPA 空壳对百度与部分 AI 爬虫不友好）',
    '建议为公开着陆页增加 SSR 或构建期轻量预渲染，在初始 HTML 中输出 <h1> 与核心摘要。',
  );

  pushCheck(
    'meta_basics',
    'Title + Description + Canonical 基础元标签',
    10,
    Boolean(htmlInfo?.title && htmlInfo?.description && htmlInfo?.canonical),
    `title=${Boolean(htmlInfo?.title)}, desc=${Boolean(htmlInfo?.description)}, canonical=${Boolean(htmlInfo?.canonical)}`,
    '在 <head> 中补齐唯一且精准的 <title>、<meta name="description"> 与 <link rel="canonical">。',
  );

  pushCheck(
    'open_graph',
    '开放图谱 OG 封面图与 Twitter Card',
    10,
    Boolean(htmlInfo?.ogImage && !htmlInfo.ogImage.endsWith('.svg') && htmlInfo?.twitterCard),
    htmlInfo?.ogImage
      ? `og:image=${htmlInfo.ogImage} | twitter:card=${htmlInfo.twitterCard || '缺失'}`
      : '缺少 og:image 或使用了社交爬虫不识别的 SVG',
    '配置 1200×630 PNG/JPG 格式的 og:image 与 twitter:card=summary_large_image。',
  );

  pushCheck(
    'json_ld',
    'Schema.org JSON-LD 结构化数据',
    15,
    (htmlInfo?.validJsonLdCount ?? 0) > 0,
    `有效 JSON-LD 块数量: ${htmlInfo?.validJsonLdCount ?? 0}`,
    '添加合法的 Organization / SoftwareApplication / FAQPage JSON-LD，提升 Google 与 AI 实体抽取精度。',
  );

  const robotsHasSitemap = robotsRes.ok && /sitemap:/i.test(robotsRes.text);
  pushCheck(
    'robots_txt',
    'robots.txt 存在且声明 Sitemap',
    10,
    robotsRes.ok && robotsHasSitemap,
    robotsRes.ok
      ? `HTTP ${robotsRes.status} (${robotsHasSitemap ? '已声明 Sitemap' : '未声明 Sitemap'})`
      : `HTTP ${robotsRes.status || 'ERR'}`,
    '在站点根目录提供 /robots.txt，放行公开页面并补充 Sitemap: https://your-domain/sitemap.xml。',
  );

  const sitemapUrlCount = sitemapRes.ok ? (sitemapRes.text.match(/<loc>/gi) ?? []).length : 0;
  pushCheck(
    'sitemap_xml',
    'sitemap.xml 有效且包含规范 URL',
    10,
    sitemapRes.ok && sitemapUrlCount > 0,
    sitemapRes.ok ? `HTTP ${sitemapRes.status}，包含 ${sitemapUrlCount} 个 <loc> URL` : `HTTP ${sitemapRes.status || 'ERR'}`,
    '生成标准 XML Sitemap 并提交至 Google Search Console、Bing 与百度搜索资源平台。',
  );

  const llmsValid = llmsRes.ok && llmsRes.text.trim().startsWith('#') && llmsRes.text.length >= 80;
  pushCheck(
    'llms_txt',
    '/llms.txt AI 代理友好导览协议',
    15,
    llmsValid,
    llmsRes.ok ? `HTTP ${llmsRes.status}（${llmsRes.text.length} 字符）` : `HTTP ${llmsRes.status || 'ERR'}`,
    '在站点根目录提供结构化 Markdown 格式的 /llms.txt，汇总核心产品能力、定价与代表性页面链接。',
  );

  let ardValid = false;
  if (ardRes.ok) {
    try {
      const parsed = JSON.parse(ardRes.text);
      ardValid = Boolean(parsed && typeof parsed === 'object' && parsed.specVersion);
    } catch {
      ardValid = false;
    }
  }
  pushCheck(
    'ard_json',
    '/.well-known/ard.json AI 资源发现清单（加分项）',
    5,
    ardValid,
    ardValid ? `HTTP ${ardRes.status}（有效 ARD 清单）` : `HTTP ${ardRes.status || '未配置'}`,
    '可选在 /.well-known/ard.json 声明站点代表性问答与 Markdown 文档入口，便于 AI Agent 自动索引。',
  );

  const score = checks.reduce((sum, item) => sum + item.earned, 0);
  const maxScore = checks.reduce((sum, item) => sum + item.weight, 0);

  return {
    origin,
    checkedAt: new Date().toISOString(),
    score,
    maxScore,
    grade: score >= 90 ? 'A (AI-Ready)' : score >= 75 ? 'B (Good)' : score >= 50 ? 'C (Needs Work)' : 'D (Invisible)',
    checks,
  };
}

function printHumanReport(report) {
  console.log('');
  console.log('============================================================');
  console.log(`Chinese GEO Readiness Audit · ${report.origin}`);
  console.log(`综合技术就绪度: ${report.score} / ${report.maxScore}  [${report.grade}]`);
  console.log('------------------------------------------------------------');
  for (const item of report.checks) {
    const badge = item.passed ? '✓' : '✗';
    console.log(` ${badge} [${String(item.earned).padStart(2, ' ')}/${String(item.weight).padStart(2, ' ')}] ${item.label}`);
    console.log(`       实测: ${item.detail}`);
    if (item.advice) {
      console.log(`       建议: ${item.advice}`);
    }
  }
  console.log('============================================================');
  console.log('参考标准与中文四引擎实测白皮书: https://kitohq.com/geo');
  console.log('');
}

const isCli =
  process.argv[1] &&
  import.meta.url === new URL(`file://${process.argv[1]}`).href;

if (isCli) {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const target = args.find((a) => !a.startsWith('--'));
  if (!target || args.includes('-h') || args.includes('--help')) {
    console.log('用法: node scripts/check-geo-ready.mjs <https://your-site.com> [--json]');
    process.exit(target ? 0 : 1);
  }
  try {
    const report = await auditGeoReadiness(target);
    if (asJson) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      printHumanReport(report);
    }
  } catch (err) {
    console.error(`错误: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
