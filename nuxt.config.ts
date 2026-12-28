import { usedIcons } from './build/usedIcons';

const isVercel = Boolean(process.env.VERCEL);

export default defineNuxtConfig({
  devtools: { enabled: false },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      link: [{ rel: 'icon', href: '/favicon.ico' }],
    },
  },
  extends: ['shadcn-docs-nuxt'],
  i18n: {
    defaultLocale: 'en',
    locales: [
      {
        code: 'en',
        name: 'English',
        language: 'en-US',
      },
    ],
  },
  content: {
    highlight: {
      // The theme preloads common web languages; the guides also need these.
      preload: ['dockerfile', 'go', 'python', 'powershell', 'jsx', 'groovy', 'hcl', 'sql', 'rust', 'nginx', 'mermaid'],
    },
  },
  nitro: {
    preset: isVercel ? 'vercel' : undefined,
    prerender: {
      crawlLinks: isVercel,
      failOnError: false,
    },
  },
  experimental: {
    defaults: {
      nuxtLink: {
        // Prefetching a link makes Nuxt Content download that whole page. With
        // the full sidebar visible that was ~35 requests and ~4 MB per visit,
        // so only prefetch links the reader hovers or focuses.
        prefetchOn: { visibility: false, interaction: true },
      },
    },
  },
  image: {
    // Images are already small, so skip Vercel's metered image optimization.
    provider: 'none',
  },
  icon: {
    serverBundle: {
      // The full logos set is 8.8 MB for a handful of icons, enough to run a
      // 2 GB build out of memory, so bundle only the ones the site uses.
      collections: ['lucide', 'lucide-lab', 'vscode-icons', usedIcons('logos')],
    },
  },
  sourcemap: { server: false, client: false },
  // Content only changes on deploy, so pages are prerendered to static files.
  // Avoid `isr` on wildcards: every unknown URL a bot tries becomes a function
  // run plus a billed ISR write.
  routeRules: {
    '/getting-started': { redirect: { to: '/getting-started/introduction', statusCode: 302 } },
    '/learn-docker': { redirect: { to: '/learn-docker/docker/containers', statusCode: 302 } },
    '/learn-kubernetes': { redirect: { to: '/learn-kubernetes/kubernetes/architecture', statusCode: 302 } },
    '/tools': { redirect: { to: '/tools/dockerfile-generator', statusCode: 302 } },
    '/': { prerender: isVercel },
    '/getting-started/**': { prerender: isVercel },
    '/learn-docker/**': { prerender: isVercel },
    '/learn-kubernetes/**': { prerender: isVercel },
    '/tools/**': { prerender: isVercel },
    '/blog/**': { prerender: isVercel },
    '/_nuxt/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
  },
  compatibilityDate: '2024-07-06',
});
