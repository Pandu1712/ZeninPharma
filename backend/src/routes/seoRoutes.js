import { Router } from 'express';
import env from '../config/env.js';
import { query } from '../config/db.js';

const router = Router();

const STATIC_ROUTES = [
  '/',
  '/about',
  '/products',
  '/categories',
  '/quality',
  '/contact',
  '/faq',
  '/track-order',
  '/privacy-policy',
  '/terms',
  '/shipping-policy',
  '/return-policy',
  '/refund-policy',
  '/cancellation-policy',
  '/grievance',
];

router.get('/robots.txt', (req, res) => {
  const baseUrl = env.clientUrl.replace(/\/$/, '');
  const content = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /dashboard',
    'Disallow: /checkout',
    'Disallow: /api/',
    `Sitemap: ${baseUrl}/sitemap.xml`,
  ].join('\n');

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  return res.status(200).send(content);
});

router.get('/sitemap.xml', async (_req, res) => {
  const baseUrl = env.clientUrl.replace(/\/$/, '');
  let dynamicUrls = [];

  try {
    const [categories, products] = await Promise.all([
      query('SELECT slug, updated_at FROM categories WHERE is_active = 1'),
      query("SELECT slug, updated_at FROM products WHERE status = 'active' AND is_active = 1"),
    ]);
    dynamicUrls = [
      ...categories.map((c) => ({ loc: `${baseUrl}/categories/${c.slug}`, lastmod: c.updated_at })),
      ...products.map((p) => ({ loc: `${baseUrl}/products/${p.slug}`, lastmod: p.updated_at })),
    ];
  } catch {
    // Fallback to static routes if DB is not yet connected
  }

  const urls = [
    ...STATIC_ROUTES.map((r) => ({ loc: `${baseUrl}${r}`, lastmod: null })),
    ...dynamicUrls,
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url><loc>${u.loc}</loc>${
        u.lastmod ? `<lastmod>${new Date(u.lastmod).toISOString().slice(0, 10)}</lastmod>` : ''
      }</url>`
  )
  .join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  return res.status(200).send(xml);
});

export default router;
