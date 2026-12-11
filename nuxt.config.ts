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
      title: 'つむログ | 閉店していない店を検索',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Instagram「つむログ」で訪れた飲食店を、エリア・ジャンル・店名で検索。閉店が判明した店は結果から除外します。' },
        { name: 'theme-color', content: '#b45309' },
        { property: 'og:title', content: 'つむログ | 閉店していない店を検索' },
        { property: 'og:description', content: 'Instagramで訪れた飲食店をエリア・ジャンル・店名で検索できるサイト。' },
        { property: 'og:type', content: 'website' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },
  nitro: {
    prerender: { routes: ['/', ...shops.map(s => `/shops/${s.id}`)] },
  },
})
