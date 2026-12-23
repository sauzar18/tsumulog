<script setup lang="ts">
import { SITE_URL, SITE_NAME, SITE_NAME_EN, SITE_OG_IMAGE } from '~/utils/site'
import { areaLabel, genreLabel } from '~/utils/i18n'

const { locale, t } = useLocale()
const route = useRoute()

const slug = String(route.params.slug)
const { data, error } = await useFetch(`/api/areas/${encodeURIComponent(slug)}`, { key: `area-${slug}` })
if (error.value || !data.value) {
  throw createError({ statusCode: error.value?.statusCode ?? 404, fatal: true })
}
const area = computed(() => data.value!)

const name = computed(() => areaLabel(area.value.name, locale.value))
const sep = computed(() => locale.value === 'en' ? ', ' : '・')
const topGenres = computed(() => area.value.genres.slice(0, 3).map(([g]) => genreLabel(g, locale.value)).join(sep.value))
const lead = computed(() => t.value.areaLead(name.value, area.value.count, topGenres.value))
/** 2回以上訪れた店（多い順に3店まで） */
const repeats = computed(() => area.value.shops.filter(s => s.visitCount > 1).slice(0, 3))

const selectedGenre = ref('')
/** 絞り込みに出すジャンル（2店以上） */
const genreChips = computed(() => area.value.genres.filter(([, n]) => n > 1))
const visibleShops = computed(() => selectedGenre.value
  ? area.value.shops.filter(s => s.genres.includes(selectedGenre.value))
  : area.value.shops)

const pageUrl = `${SITE_URL}/areas/${slug}`
const pageTitle = computed(() =>
  `${t.value.areaPageTitle(name.value, area.value.count, topGenres.value)} | ${locale.value === 'en' ? SITE_NAME_EN : SITE_NAME}`)
const ogImage = computed(() => area.value.photo ? `${SITE_URL}${area.value.photo}` : SITE_OG_IMAGE)

useHead(() => ({
  title: pageTitle.value,
  htmlAttrs: { lang: locale.value },
  link: [{ rel: 'canonical', href: pageUrl }],
  meta: [
    { name: 'description', content: lead.value },
    { property: 'og:title', content: pageTitle.value },
    { property: 'og:description', content: lead.value },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: pageUrl },
    { property: 'og:image', content: ogImage.value },
    { property: 'og:image:width', content: area.value.photo ? '800' : '1200' },
    { property: 'og:image:height', content: area.value.photo ? '600' : '630' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: pageTitle.value },
    { name: 'twitter:description', content: lead.value },
    { name: 'twitter:image', content: ogImage.value },
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        'name': t.value.areaHeading(name.value),
        'numberOfItems': area.value.count,
        'itemListElement': area.value.shops.map((s, i) => ({
          '@type': 'ListItem',
          'position': i + 1,
          'name': s.name,
          'url': `${SITE_URL}/shops/${s.id}`,
        })),
      }).replace(/</g, '\\u003c'),
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': [
          { '@type': 'ListItem', 'position': 1, 'name': SITE_NAME, 'item': `${SITE_URL}/` },
          { '@type': 'ListItem', 'position': 2, 'name': t.value.areasTitle, 'item': `${SITE_URL}/areas` },
          { '@type': 'ListItem', 'position': 3, 'name': name.value, 'item': pageUrl },
        ],
      }).replace(/</g, '\\u003c'),
    },
  ],
}))
</script>

<template>
  <div class="paper-texture min-h-dvh">
    <SiteHeader />
    <main class="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <nav class="flex items-center gap-2 py-5 text-[13px] text-ink-faint">
        <NuxtLink to="/" class="font-medium transition-colors hover:text-shu">{{ t.siteName }}</NuxtLink>
        <span aria-hidden="true">/</span>
        <NuxtLink to="/areas" class="font-medium transition-colors hover:text-shu">{{ t.areasTitle }}</NuxtLink>
        <span aria-hidden="true">/</span>
        <span class="truncate text-ink-soft">{{ name }}</span>
      </nav>

      <h1 class="mt-3 font-serif text-3xl font-black leading-[1.35] tracking-wide sm:text-4xl">
        {{ t.areaHeading(name) }}
      </h1>
      <p class="mt-4 max-w-2xl leading-[1.95] text-ink-soft">{{ lead }}</p>
      <p v-if="repeats.length" class="mt-2 max-w-2xl text-sm leading-[1.95] text-ink-soft">
        {{ t.areaRepeats }}
        <template v-for="(s, i) in repeats" :key="s.id">
          <span v-if="i" aria-hidden="true">{{ locale === 'en' ? ', ' : '、' }}</span><NuxtLink :to="`/shops/${s.id}`" class="font-bold text-ink underline decoration-kin decoration-2 underline-offset-4 transition-colors hover:text-shu">{{ s.name }}</NuxtLink>{{ locale === 'en' ? ` (${t.visitsTotal(s.visitCount)})` : `（${t.visitsTotal(s.visitCount)}）` }}
        </template>
      </p>
      <p v-if="area.article" class="mt-5">
        <NuxtLink :to="`/ie-nomi/${area.article.slug}`" class="inline-flex min-h-11 items-center rounded-2xl border border-shu px-5 py-2.5 text-sm font-bold leading-relaxed text-shu transition-colors hover:bg-shu hover:text-white">
          {{ t.areaArticle }}{{ area.article.title }}
        </NuxtLink>
      </p>

      <div v-if="genreChips.length > 1" class="mt-8 flex flex-wrap gap-2" role="group" :aria-label="t.genreFilterLabel">
        <button
          v-for="[genre, n] in [['', area.count] as [string, number], ...genreChips]"
          :key="genre"
          type="button"
          :aria-pressed="selectedGenre === genre"
          class="min-h-11 rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors"
          :class="selectedGenre === genre
            ? 'border-ink bg-ink text-paper'
            : 'border-line bg-card text-ink-soft hover:border-kin hover:text-ink'"
          @click="selectedGenre = genre"
        >
          {{ genre ? genreLabel(genre, locale) : t.allGenres }}<span class="ml-1 text-[11px] opacity-70">{{ n }}</span>
        </button>
      </div>

      <div class="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <ShopCard v-for="shop in visibleShops" :key="shop.id" :shop="shop" />
      </div>

      <section class="mt-16">
        <h2 class="flex items-center gap-3 font-serif text-xl font-bold tracking-wide">
          {{ t.otherAreas }}
          <span class="h-px flex-1 bg-line" aria-hidden="true" />
        </h2>
        <AreaLinks class="mt-5" :exclude="area.slug" />
      </section>
    </main>
    <SiteFooter />
  </div>
</template>
