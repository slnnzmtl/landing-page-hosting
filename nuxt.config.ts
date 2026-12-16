import { defineNuxtConfig } from 'nuxt/config'
import { getServiceRoutes } from './domains/service/service-routes'
import { DEFAULT_DIRECTUS_URL, shouldFetchCmsPrerenderSlugs } from './utils/cms/client'

/** Build-time only; baked into the Umami script tag (safe to expose in HTML). */
const umamiWebsiteId = process.env.UMAMI_WEBSITE_ID || process.env.NUXT_UMAMI_WEBSITE_ID || ''

/**
 * First-party copy of https://cloud.umami.is/script.js at public/u.js (re-copy when Umami updates).
 *  Collect is proxied by Caddy: POST /u/api/send → https://gateway.umami.is/api/send
 */
export default defineNuxtConfig({
  extends: [
    './domains/survey',
    './domains/service',
    './domains/products',
    './domains/projects',
    './domains/cases',
  ],
  modules: ['@nuxtjs/tailwindcss'],
  ssr: true,
  devtools: { enabled: process.env.NODE_ENV !== 'production' },
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: {
        lang: 'en',
        class: 'dark',
      },
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
        { rel: 'icon', type: 'image/png', href: '/favicon-32x32.png', sizes: '32x32' },
        { rel: 'icon', type: 'image/png', href: '/favicon-16x16.png', sizes: '16x16' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
        // Fetch the fonts with the HTML instead of after the CSS, so text rarely renders in the fallback first.
        { rel: 'preload', href: '/fonts/geist/Geist-Variable.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
        { rel: 'preload', href: '/fonts/geist/GeistMono-Variable.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
      ],
      script: umamiWebsiteId
        ? [
            {
              'src': '/u.js',
              'defer': true,
              'data-website-id': umamiWebsiteId,
              'data-host-url': 'https://kazansky.dev/u',
              'data-fetch-credentials': 'omit',
              'data-domains': 'kazansky.dev',
            },
          ]
        : [],
    },
  },
  runtimeConfig: {
    umamiWebsiteId,
    /** Server-only Directus build reader — never NUXT_PUBLIC_*. */
    directusUrl: process.env.DIRECTUS_URL || DEFAULT_DIRECTUS_URL,
    directusToken: process.env.DIRECTUS_TOKEN || '',
    public: {
      surveyWebhookUrl: process.env.SURVEY_WEBHOOK_URL || '',
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || process.env.SITE_URL || '',
    },
  },
  routeRules: {
    '/survey/**': {
      ssr: true,
      headers: { 'X-Robots-Tag': 'noindex, nofollow' },
    },
    '/service/**': {
      ssr: false,
      headers: { 'X-Robots-Tag': 'noindex, nofollow' },
    },
  },
  // Avoid idle-prefetch of /experience and /products payloads during mobile TBT.
  experimental: {
    defaults: {
      nuxtLink: {
        prefetch: false,
      },
    },
  },
  nitro: {
    // Production: Caddy sends /api/contact to contact-service/. Dev: run it on :8084.
    devProxy: {
      '/api/contact': { target: 'http://127.0.0.1:8084/api/contact', changeOrigin: true },
    },
    prerender: {
      // Explicit routes required: crawlLinks is false; service is client-only (ssr: false)
      // Product slugs are appended in nitro:config during generate (CMS-driven).
      crawlLinks: false,
      routes: [
        '/',
        '/projects',
        '/projects/rekordbox-playlist-converter',
        '/experience',
        ...getServiceRoutes(),
        '/products',
        '/contact',
        '/sitemap.xml',
        '/robots.txt',
      ],
    },
  },
  hooks: {
    async 'nitro:config'(nitroConfig) {
      // Generate/dev with a token only. Skip `nuxt prepare` / Vitest / postinstall.
      if (!shouldFetchCmsPrerenderSlugs()) return

      try {
        const { fetchProductSlugs, fetchCaseSlugs } = await import('./utils/cms/load')
        const [productSlugs, caseSlugs] = await Promise.all([
          fetchProductSlugs(),
          fetchCaseSlugs(),
        ])
        const routes = [
          ...productSlugs.map(slug => `/products/${slug}`),
          ...caseSlugs.map(slug => `/projects/${slug}`),
        ]
        nitroConfig.prerender = nitroConfig.prerender || {}
        const existing = nitroConfig.prerender.routes || []
        nitroConfig.prerender.routes = [...new Set([...existing, ...routes])]
      }
      catch (error) {
        console.error('[nitro:config] Failed to load CMS product/case slugs:', error)
        throw error
      }
    },
  },
  tailwindcss: {
    cssPath: '@/assets/main.css',
  },
})
