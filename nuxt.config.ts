import tailwindcss from '@tailwindcss/vite'
import shops from './data/shops.json'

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
      title: 'つむログ | 東京のうまい店を、歩いて集めた記録',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Instagram「つむログ」で訪れた飲食店434店の紹介サイト。エリア・ジャンル・店名で検索でき、閉店が判明した店は結果から除外します。' },
        { name: 'theme-color', content: '#26201a' },
        { property: 'og:title', content: 'つむログ | 東京のうまい店を、歩いて集めた記録' },
        { property: 'og:description', content: '実際に訪れた飲食店を、写真と紹介コラムで綴るグルメ記録。エリア・ジャンル・店名で検索できます。' },
        { property: 'og:type', content: 'website' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&family=Noto+Serif+JP:wght@500;600;700;900&display=swap',
        },
      ],
    },
  },
  nitro: {
    prerender: { routes: ['/', ...shops.map(s => `/shops/${s.id}`)] },
  },
})
