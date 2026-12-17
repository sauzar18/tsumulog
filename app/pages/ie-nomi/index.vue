<script setup lang="ts">
import articlesData from '~~/data/articles.json'
import type { Article } from '~/types/article'
import { SITE_URL, SITE_NAME, SITE_OG_IMAGE } from '~/utils/site'

const articles = (articlesData as Article[])
  .slice()
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))

const pageUrl = `${SITE_URL}/ie-nomi`
const pageTitle = `家飲み・お取り寄せ | ${SITE_NAME}`
const pageDescription = '家でうまい酒を飲むための選び方ガイド。日本酒の定期便・サブスク比較、宅飲みおつまみの宅配・ミールキット、エリア別はしご酒まとめを、実際に訪れた店の記録とあわせて紹介します。'

useHead({
  title: pageTitle,
  link: [{ rel: 'canonical', href: pageUrl }],
  meta: [
    { name: 'description', content: pageDescription },
    { property: 'og:title', content: pageTitle },
    { property: 'og:description', content: pageDescription },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: pageUrl },
    { property: 'og:image', content: SITE_OG_IMAGE },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: pageTitle },
    { name: 'twitter:description', content: pageDescription },
    { name: 'twitter:image', content: SITE_OG_IMAGE },
  ],
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: pageTitle,
      description: pageDescription,
      url: pageUrl,
      hasPart: articles.map(a => ({
        '@type': 'Article',
        headline: a.title,
        url: `${SITE_URL}/ie-nomi/${a.slug}`,
        datePublished: a.publishedAt,
        dateModified: a.updatedAt,
      })),
    }).replace(/</g, '\\u003c'),
  }],
})
</script>

<template>
  <div class="paper-texture min-h-screen">
    <SiteHeader />
    <main class="mx-auto w-full max-w-6xl px-4 pb-4 pt-10 sm:px-6 sm:pt-14">
      <p class="text-xs font-bold tracking-[0.3em] text-kin">IE-NOMI &amp; OTORIYOSE</p>
      <h1 class="mt-3 font-serif text-3xl font-black leading-snug sm:text-4xl">家飲み・お取り寄せ</h1>
      <p class="mt-4 max-w-2xl leading-relaxed text-ink-soft">
        外で飲んだ記録がつむログの本編なら、こちらは家で飲む日のための選び方ガイド。
        日本酒の定期便、宅飲みおつまみの宅配、エリア別のはしご酒まとめを紹介します。
      </p>
      <ArticleDisclosure class="mt-5" pr alcohol />

      <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <NuxtLink
          v-for="a in articles"
          :key="a.slug"
          :to="`/ie-nomi/${a.slug}`"
          class="group flex flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-sm transition-shadow hover:shadow-md"
        >
          <img
            v-if="a.image"
            :src="a.image.src"
            :alt="a.image.alt"
            width="1200"
            height="675"
            loading="lazy"
            decoding="async"
            class="aspect-video w-full object-cover"
            @error="($event.target as HTMLImageElement).style.display = 'none'"
          >
          <div class="flex flex-1 flex-col p-6">
          <p class="flex items-center gap-2 text-xs font-bold tracking-wider text-kin">
            {{ a.category }}
            <span v-if="a.pr" class="rounded-sm bg-shu px-1.5 py-0.5 text-[11px] font-black tracking-wider text-white">PR</span>
          </p>
          <h2 class="mt-3 font-serif text-lg font-bold leading-relaxed group-hover:text-shu-deep">{{ a.title }}</h2>
          <p class="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-soft">{{ a.description }}</p>
          <p class="mt-auto pt-5 text-xs text-ink-faint">{{ a.publishedAt.replaceAll('-', '/') }} 公開</p>
          </div>
        </NuxtLink>
      </div>
    </main>
    <SiteFooter />
  </div>
</template>
