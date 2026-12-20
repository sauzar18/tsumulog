<script setup lang="ts">
import articlesData from '~~/data/articles.json'
import shopsData from '~~/data/shops.json'
import type { Article, ArticleSection, ArticleSectionImage } from '~/types/article'
import type { Shop } from '~/types/shop'
import { SITE_URL, SITE_NAME, SITE_OG_IMAGE } from '~/utils/site'

const route = useRoute()

/** 未配置の写真スロットは枠ごと消す（errorイベントが hydration 前に発火した場合の保険） */
function hideFigure(event: Event) {
  ;(event.target as HTMLImageElement).closest('figure')?.remove()
}

/** セクション写真を配列に正規化（1枚指定・複数枚指定の両対応） */
function sectionImages(sec: ArticleSection): ArticleSectionImage[] {
  if (!sec.image) return []
  return Array.isArray(sec.image) ? sec.image : [sec.image]
}

onMounted(() => {
  document.querySelectorAll<HTMLImageElement>('.article-body figure img').forEach((img) => {
    if (img.complete && img.naturalWidth === 0) img.closest('figure')?.remove()
  })
})
const articles = articlesData as Article[]
const article = computed(() => articles.find(a => a.slug === String(route.params.slug)))

/** エリア別まとめ：shops.json から閉店を除き、訪問回数→最終訪問日の順に自動生成 */
const pickedShops = computed<Shop[]>(() => {
  const q = article.value?.shopQuery
  if (!q) return []
  return (shopsData as Shop[])
    .filter(s => s.areas.includes(q.area) && s.status !== 'closed')
    .sort((a, b) => b.visitCount - a.visitCount || (b.lastVisit ?? '').localeCompare(a.lastVisit ?? ''))
    .slice(0, q.limit)
})

const others = computed(() => articles.filter(a => a.slug !== article.value?.slug).slice(0, 3))

const pageUrl = computed(() => article.value ? `${SITE_URL}/ie-nomi/${article.value.slug}` : `${SITE_URL}/ie-nomi`)
const pageTitle = computed(() => article.value ? `${article.value.title} | ${SITE_NAME}` : SITE_NAME)

useHead(() => ({
  title: pageTitle.value,
  link: [{ rel: 'canonical', href: pageUrl.value }],
  meta: [
    { name: 'description', content: article.value?.description ?? '' },
    { property: 'og:title', content: pageTitle.value },
    { property: 'og:description', content: article.value?.description ?? '' },
    { property: 'og:type', content: 'article' },
    { property: 'og:url', content: pageUrl.value },
    { property: 'og:image', content: article.value?.image ? `${SITE_URL}${article.value.image.src}` : SITE_OG_IMAGE },
    { property: 'og:image:alt', content: article.value?.image?.alt ?? '' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: pageTitle.value },
    { name: 'twitter:description', content: article.value?.description ?? '' },
    { name: 'twitter:image', content: article.value?.image ? `${SITE_URL}${article.value.image.src}` : SITE_OG_IMAGE },
  ],
  script: article.value ? [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.value.title,
      description: article.value.description,
      datePublished: article.value.publishedAt,
      dateModified: article.value.updatedAt,
      author: { '@type': 'Person', name: 'つむけん' },
      publisher: { '@type': 'Organization', name: SITE_NAME },
      ...(article.value.image ? { image: `${SITE_URL}${article.value.image.src}` } : {}),
      mainEntityOfPage: pageUrl.value,
    }).replace(/</g, '\\u003c'),
  }] : [],
}))
</script>

<template>
  <div class="paper-texture min-h-screen">
    <SiteHeader />
    <main v-if="article" class="mx-auto w-full max-w-3xl px-4 pb-4 pt-10 sm:px-6 sm:pt-14">
      <NuxtLink to="/ie-nomi" class="text-sm font-bold text-ink-soft underline-offset-4 hover:text-shu hover:underline">
        ← 家飲み・お取り寄せ一覧
      </NuxtLink>

      <p class="mt-8 text-xs font-bold tracking-[0.3em] text-kin">{{ article.category }}</p>
      <h1 class="mt-3 font-serif text-3xl font-black leading-snug sm:text-4xl">{{ article.title }}</h1>
      <p class="mt-4 text-sm text-ink-faint">
        {{ article.publishedAt.replaceAll('-', '/') }} 公開
        <span v-if="article.updatedAt !== article.publishedAt">／ {{ article.updatedAt.replaceAll('-', '/') }} 更新</span>
      </p>
      <ArticleDisclosure class="mt-5" :pr="article.pr" :alcohol="article.alcohol" />

      <figure v-if="article.image" class="mt-8">
        <img
          :src="article.image.src"
          :alt="article.image.alt"
          width="1200"
          height="675"
          fetchpriority="high"
          decoding="async"
          class="aspect-video w-full rounded-3xl border border-line object-cover"
          @error="hideFigure"
        >
        <figcaption class="mt-2 text-xs text-ink-faint">イメージイラスト</figcaption>
      </figure>

      <div class="article-body mt-10 space-y-12">
        <section v-for="sec in article.sections" :key="sec.heading">
          <h2 class="border-l-4 border-shu pl-3 font-serif text-xl font-bold leading-relaxed">{{ sec.heading }}</h2>
          <figure v-for="img in sectionImages(sec)" :key="img.src" class="mt-5">
            <img
              :src="img.src"
              :alt="img.alt"
              width="1200"
              height="900"
              loading="lazy"
              decoding="async"
              class="aspect-[4/3] w-full rounded-3xl border border-line object-cover"
              @error="hideFigure"
            >
            <figcaption v-if="img.caption" class="mt-2 text-xs text-ink-faint">{{ img.caption }}</figcaption>
          </figure>
          <p v-for="(p, i) in sec.paragraphs" :key="i" class="mt-4 text-ink-soft">{{ p }}</p>
          <ul v-if="sec.list?.length" class="mt-5 space-y-2 rounded-2xl border border-line bg-card p-5 text-sm leading-relaxed">
            <li v-for="item in sec.list" :key="item" class="flex gap-2">
              <span class="font-bold text-shu">・</span><span>{{ item }}</span>
            </li>
          </ul>
          <p v-if="sec.link" class="mt-5">
            <NuxtLink :to="sec.link.url" class="inline-flex min-h-11 items-center rounded-full border border-shu px-5 py-2.5 text-sm font-bold text-shu transition-colors hover:bg-shu hover:text-white">
              {{ sec.link.label }}
            </NuxtLink>
          </p>
        </section>
      </div>

      <section v-if="pickedShops.length" class="mt-14">
        <h2 class="border-l-4 border-shu pl-3 font-serif text-xl font-bold leading-relaxed">
          {{ article.shopQuery?.area }}で実際に訪れた店（閉店を除く）
        </h2>
        <div class="mt-6 grid gap-5 sm:grid-cols-2">
          <ShopCard v-for="s in pickedShops" :key="s.id" :shop="s" />
        </div>
      </section>

      <section v-if="article.affiliateSlots.length" class="mt-14">
        <h2 class="border-l-4 border-shu pl-3 font-serif text-xl font-bold leading-relaxed">紹介したサービス</h2>
        <div class="mt-6 space-y-4">
          <AffiliateSlot v-for="slot in article.affiliateSlots" :key="slot.label" :slot="slot" />
        </div>
      </section>

      <section v-if="article.sources.length" class="mt-12 text-sm leading-loose text-ink-soft">
        <h2 class="font-serif text-base font-bold text-ink">出典・公式情報</h2>
        <ul class="mt-2">
          <li v-for="src in article.sources" :key="src.url">
            <a :href="src.url" target="_blank" rel="noopener noreferrer" class="underline-offset-4 hover:text-shu hover:underline">{{ src.label }}</a>
          </li>
        </ul>
        <p class="mt-3 text-xs text-ink-faint">価格・条件は記事更新時点の公開情報です。申し込み前に公式サイトで最新情報をご確認ください。</p>
      </section>

      <section v-if="others.length" class="mt-16">
        <h2 class="font-serif text-lg font-bold">ほかの記事</h2>
        <ul class="mt-4 space-y-3">
          <li v-for="a in others" :key="a.slug">
            <NuxtLink :to="`/ie-nomi/${a.slug}`" class="font-medium underline-offset-4 hover:text-shu hover:underline">
              {{ a.title }}
            </NuxtLink>
          </li>
        </ul>
      </section>
    </main>
    <main v-else class="mx-auto w-full max-w-3xl px-4 py-20 text-center">
      <p class="font-serif text-xl font-bold">記事が見つかりませんでした。</p>
      <NuxtLink to="/ie-nomi" class="mt-6 inline-block font-bold text-shu underline-offset-4 hover:underline">
        ← 家飲み・お取り寄せ一覧へ
      </NuxtLink>
    </main>
    <SiteFooter />
  </div>
</template>
