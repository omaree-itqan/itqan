// Optional future: add vite-plugin-prerender or SSR if you need richer crawler snapshots for organic search.
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {defineConfig, loadEnv} from 'vite';
import {DEFAULT_SITE_URL, HERO_IMAGE_URL, SITE_NAME} from './src/site-config';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function siteUrlFromEnv(env: Record<string, string>): string {
  return (env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '');
}

function buildJsonLd(siteUrl: string, viteEnv: Record<string, string>): Record<string, unknown> {
  const business: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'AutomotiveBusiness',
    '@id': `${siteUrl}/#business`,
    name: SITE_NAME,
    description:
      'Premium mobile car detailing across the UK — full detailing, paint enhancement, and maintenance valets delivered to your location.',
    url: siteUrl,
    image: [`${siteUrl}/og-image.png`],
    logo: `${siteUrl}/favicon.svg`,
    telephone: '+447000000000',
    priceRange: '££',
    areaServed: {
      '@type': 'Country',
      name: 'United Kingdom',
    },
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'GB',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Detailing packages',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Basic Valet',
            description: 'Maintenance valet — hand wash, wheels, interior vacuum, glass.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Full Detail',
            description: 'Deep interior and exterior clean with decontamination and protection.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Premium Detail',
            description: 'Paint enhancement, engine bay, premium sealant, full interior restoration.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Ceramic Coating',
            description: 'Long-term ceramic paint protection with professional preparation.',
          },
        },
      ],
    },
  };
  const sameAs = viteEnv.VITE_SOCIAL_PROFILES;
  if (sameAs?.trim()) {
    business.sameAs = sameAs.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return business;
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  const resolvedSiteUrl = siteUrlFromEnv(env);

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'itqan-seo-html',
        transformIndexHtml(html) {
          const jsonLd = buildJsonLd(resolvedSiteUrl, env);
          return html
            .replaceAll('%SITE_URL%', resolvedSiteUrl)
            .replaceAll('%HERO_IMAGE_URL%', HERO_IMAGE_URL)
            .replace('%JSON_LD%', JSON.stringify(jsonLd));
        },
      },
      {
        name: 'itqan-seo-files',
        closeBundle() {
          const outDir = path.resolve(__dirname, 'dist');
          const fullEnv = loadEnv(mode, '.', '');
          const siteUrl = siteUrlFromEnv(fullEnv);
          const robots = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;
          const today = new Date().toISOString().slice(0, 10);
          const urls = ['/', '/book', '/privacy', '/terms'];
          const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (p) => `  <url>
    <loc>${siteUrl}${p === '/' ? '/' : p}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${p === '/' ? '1.0' : '0.6'}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
          fs.writeFileSync(path.join(outDir, 'robots.txt'), robots);
          fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemap);
        },
      },
    ],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:5174',
          changeOrigin: true,
        },
      },
    },
  };
});
