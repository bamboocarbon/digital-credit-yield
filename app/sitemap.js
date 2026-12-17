import { articles } from '@/lib/articles';

export default function sitemap() {
  const base = 'https://www.digitalcredityield.com';
  const now = new Date().toISOString();

  const blogEntries = articles.map(article => ({
    url: `${base}/blog/${article.slug}`,
    lastModified: new Date(article.updated || article.date).toISOString(),
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  return [
    // Daily — live price data changes every trading day
    { url: base,                          lastModified: now,          changeFrequency: 'daily',   priority: 1   },
    { url: `${base}/strc`,                lastModified: now,          changeFrequency: 'daily',   priority: 0.9 },
    { url: `${base}/sata`,                lastModified: now,          changeFrequency: 'daily',   priority: 0.9 },
    { url: `${base}/bmnp`,                lastModified: now,          changeFrequency: 'daily',   priority: 0.9 },
    { url: `${base}/chad`,                lastModified: now,          changeFrequency: 'daily',   priority: 0.9 },
    { url: `${base}/more`,                lastModified: now,          changeFrequency: 'daily',   priority: 0.9 },
    { url: `${base}/strk`,                lastModified: now,          changeFrequency: 'daily',   priority: 0.8 },
    { url: `${base}/strf`,                lastModified: now,          changeFrequency: 'daily',   priority: 0.8 },
    { url: `${base}/strd`,                lastModified: now,          changeFrequency: 'daily',   priority: 0.8 },
    { url: `${base}/stre`,                lastModified: now,          changeFrequency: 'daily',   priority: 0.8 },
    { url: `${base}/sats`,                lastModified: now,          changeFrequency: 'daily',   priority: 0.8 },
    // Consolidated tool pages — one selectable page per tool, covering all instruments
    { url: `${base}/chart`,               lastModified: now,          changeFrequency: 'daily',   priority: 0.8 },
    { url: `${base}/dividends`,           lastModified: now,          changeFrequency: 'weekly',  priority: 0.7 },
    { url: `${base}/projector`,           lastModified: '2026-06-18', changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/vs-treasuries`,       lastModified: '2026-06-18', changeFrequency: 'monthly', priority: 0.6 },
    // MORE's gilts comparison has its own canonical (?stock=more) and MORE-specific title, so it's a distinct indexable URL
    { url: `${base}/vs-treasuries?stock=more`, lastModified: '2026-10-14', changeFrequency: 'monthly', priority: 0.6 },
    // Weekly — money flow updates on new payments
    { url: `${base}/news`,                lastModified: now,          changeFrequency: 'daily',   priority: 0.6 },
    { url: `${base}/money-flow`,          lastModified: now,          changeFrequency: 'weekly',  priority: 0.7 },
    { url: `${base}/blog`,                lastModified: now,          changeFrequency: 'weekly',  priority: 0.7 },
    // Rarely-changing pages — fix dates, update manually when content changes
    { url: `${base}/subscribe`,           lastModified: '2026-12-07', changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/faq`,                 lastModified: '2026-11-16', changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/risks`,               lastModified: '2026-11-16', changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/glossary`,            lastModified: '2026-11-16', changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/about`,               lastModified: '2026-06-10', changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/contact`,             lastModified: '2026-06-10', changeFrequency: 'yearly',  priority: 0.5 },
    { url: `${base}/privacy-policy`,      lastModified: '2026-11-16', changeFrequency: 'yearly',  priority: 0.3 },
    { url: `${base}/terms`,               lastModified: '2026-11-16', changeFrequency: 'yearly',  priority: 0.3 },
    ...blogEntries,
  ];
}
