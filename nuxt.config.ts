import tailwindcss from '@tailwindcss/vite'
import shops from './data/shops.json'
import articles from './data/articles.json'
import areas from './data/areas.json'
import { SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION, SITE_OG_IMAGE } from './app/utils/site'
import { legacyRedirectScript } from './app/utils/domain-redirect'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-11',
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  app: {
    head: {
      htmlAttrs: { lang: 'ja' },
      title: SITE_TITLE,
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: SITE_DESCRIPTION },
        { name: 'theme-color', content: '#26201a' },
        { name: 'robots', content: 'index, follow, max-image-preview:large' },
        { name: 'google-site-verification', content: 'eESRCLAPhwXhcqOqVcmJeBSJiETDGJXsqCsY3q_h4So' },
        { property: 'og:title', content: SITE_TITLE },
        { property: 'og:description', content: SITE_DESCRIPTION },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: SITE_NAME },
        { property: 'og:locale', content: 'ja_JP' },
        { property: 'og:url', content: `${SITE_URL}/` },
        { property: 'og:image', content: SITE_OG_IMAGE },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'つむログ — うまい店を、歩いて集めた記録。' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: SITE_TITLE },
        { name: 'twitter:description', content: SITE_DESCRIPTION },
        { name: 'twitter:image', content: SITE_OG_IMAGE },
      ],
      // Googleタグマネージャー（GTM-NF94KWQH）。GA4はGTM側のタグで計測する前提で、
      // 旧GA4直接読み込み（G-EG6QJQCGF2）は二重計測防止のため廃止。
      // localhost / プライベートIP / 自動操作環境では読み込まない。
      script: [
        {
          // 旧ホストで開かれたら描画前に新ドメインへ（パス・クエリ・ハッシュ引き継ぎ）
          innerHTML: legacyRedirectScript,
          tagPosition: 'head',
        },
        {
          innerHTML:
            '(function(){var h=location.hostname;var p=h.split(\'.\');'
            + 'var local=h===\'localhost\'||h===\'127.0.0.1\'||h===\'::1\'||h.slice(-6)===\'.local\''
            + '||p[0]===\'10\'||(p[0]===\'192\'&&p[1]===\'168\')'
            + '||(p[0]===\'172\'&&+p[1]>=16&&+p[1]<=31);'
            + 'if(local||navigator.webdriver)return;'
            + 'window.dataLayer=window.dataLayer||[];'
            + 'window.dataLayer.push({\'gtm.start\':new Date().getTime(),event:\'gtm.js\'});'
            + 'var f=document.getElementsByTagName(\'script\')[0],j=document.createElement(\'script\');'
            + 'j.async=true;j.src=\'https://www.googletagmanager.com/gtm.js?id=GTM-NF94KWQH\';'
            + 'f.parentNode.insertBefore(j,f);})();',
          tagPosition: 'head',
        },
      ],
      noscript: [
        {
          innerHTML:
            '<iframe src="https://www.googletagmanager.com/ns.html?id=GTM-NF94KWQH" '
            + 'height="0" width="0" style="display:none;visibility:hidden"></iframe>',
          tagPosition: 'bodyOpen',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&family=Noto+Serif+JP:wght@600;700;900&display=swap',
        },
      ],
    },
  },
  experimental: {
    defaults: {
      nuxtLink: {
        // 画面に入っただけでは先読みせず、リンクに触れたときに読む（一覧の全店データを店舗ページで読ませない）
        prefetchOn: { visibility: false, interaction: true },
      },
    },
  },
  nitro: {
    prerender: { routes: ['/', '/ie-nomi', '/areas', ...areas.map(a => `/areas/${a.slug}`), ...articles.map(a => `/ie-nomi/${a.slug}`), ...shops.map(s => `/shops/${s.id}`)] },
  },
})
