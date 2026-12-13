<script setup lang="ts">
import shopsData from '~~/data/shops.json'
import type { Shop } from '~/types/shop'
import { SITE_URL, SITE_NAME, SITE_OG_IMAGE } from '~/utils/site'

const route = useRoute()
const shops = shopsData as Shop[]
const shop = computed(() => shops.find(s => s.id === Number(route.params.id)))

const statusLabel = computed(() => {
  if (!shop.value) return ''
  if (shop.value.status === 'open') return '営業確認済み'
  if (shop.value.status === 'closed') return '閉店'
  return '営業未確認'
})

const kicker = computed(() => {
  if (!shop.value) return ''
  return [...shop.value.areas.slice(0, 2), ...shop.value.genres.slice(0, 3)].join('　/　')
})

const mapsUrl = computed(() => {
  if (!shop.value) return '#'
  const q = encodeURIComponent(shop.value.address ?? `${shop.value.name} ${shop.value.areas[0] ?? ''}`)
  return `https://www.google.com/maps/search/?api=1&query=${q}`
})

const searchUrl = computed(() => {
  if (!shop.value) return '#'
  const q = encodeURIComponent(`${shop.value.name} ${shop.value.areas[0] ?? ''} 営業時間`)
  return `https://www.google.com/search?q=${q}`
})

/** アフィリエイト予約リンク（A8.net提携済み：Retty／一休.comレストラン） */
const ikyuUrl = computed(() => {
  if (!shop.value) return '#'
  const keyword = encodeURIComponent(`${shop.value.name} ${shop.value.areas[0] ?? ''}`.trim())
  const target = `https://restaurant.ikyu.com/search?keyword=${keyword}`
  return `https://px.a8.net/svt/ejp?a8mat=4BIOXJ+GGEBOY+1OK+TR8TE&a8ejpredirect=${encodeURIComponent(target)}`
})
const rettyUrl = 'https://px.a8.net/svt/ejp?a8mat=4BIOXJ+GFSW36+4EI4+BX3J6'

function formatDate(date: string | null) {
  if (!date) return ''
  const [y, m, d] = date.split('-')
  return `${y}年${Number(m)}月${Number(d)}日`
}

/** 同じエリア・ジャンルの店（閉店を除く） */
const related = computed(() => {
  if (!shop.value) return []
  const current = shop.value
  return shops
    .filter(s => s.id !== current.id && s.status !== 'closed')
    .map(s => ({
      shop: s,
      score:
        s.areas.filter(a => current.areas.includes(a)).length * 2
        + s.genres.filter(g => current.genres.includes(g)).length,
    }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score || (b.shop.lastVisit ?? '').localeCompare(a.shop.lastVisit ?? ''))
    .slice(0, 3)
    .map(x => x.shop)
})

const infoRows = computed(() => {
  if (!shop.value) return []
  const s = shop.value
  const rows: { label: string, value: string }[] = []
  if (s.areas.length) rows.push({ label: 'エリア', value: s.areas.join('・') })
  if (s.genres.length) rows.push({ label: 'ジャンル', value: s.genres.join('・') })
  if (s.address) rows.push({ label: '住所', value: s.address })
  if (s.access) rows.push({ label: 'アクセス', value: s.access })
  if (s.hours) rows.push({ label: '営業時間', value: s.hours })
  if (s.phone) rows.push({ label: '電話', value: s.phone })
  rows.push({
    label: '営業状況',
    value: s.status === 'open'
      ? `営業確認済み${s.statusCheckedAt ? `（${formatDate(s.statusCheckedAt)}確認）` : ''}`
      : s.status === 'closed'
        ? '閉店が判明しています'
        : '未確認（来店前にご確認ください）',
  })
  if (s.visitCount > 0) {
    rows.push({
      label: '訪問記録',
      value: `全${s.visitCount}回${s.lastVisit ? `・最終訪問 ${formatDate(s.lastVisit)}` : ''}`,
    })
  }
  return rows
})

const pageUrl = computed(() => shop.value ? `${SITE_URL}/shops/${shop.value.id}` : `${SITE_URL}/`)
const pageTitle = computed(() => shop.value
  ? `${shop.value.name}（${[...shop.value.areas.slice(0, 1), ...shop.value.genres.slice(0, 1)].join('・')}）| ${SITE_NAME}`
  : SITE_NAME)
const pageDescription = computed(() => shop.value
  ? `${shop.value.catch ?? ''} ${shop.value.column[0]?.slice(0, 110) ?? ''}`.trim()
  : 'つむログの店舗紹介')

/** OGP画像：店のメイン写真（4:3）を優先し、写真がない店は共通OGP画像にフォールバック */
const ogImage = computed(() => shop.value?.photo ? `${SITE_URL}${shop.value.photo}` : SITE_OG_IMAGE)
const ogImageSize = computed(() => shop.value?.photo ? { width: '800', height: '600' } : { width: '1200', height: '630' })

useHead(() => ({
  title: pageTitle.value,
  link: [{ rel: 'canonical', href: pageUrl.value }],
  meta: [
    { name: 'description', content: pageDescription.value },
    { property: 'og:title', content: pageTitle.value },
    { property: 'og:description', content: pageDescription.value },
    { property: 'og:type', content: 'article' },
    { property: 'og:url', content: pageUrl.value },
    { property: 'og:image', content: ogImage.value },
    { property: 'og:image:width', content: ogImageSize.value.width },
    { property: 'og:image:height', content: ogImageSize.value.height },
    { property: 'og:image:alt', content: shop.value?.photo ? `${shop.value.name}の料理写真` : 'つむログ — うまい店を、歩いて集めた記録。' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: pageTitle.value },
    { name: 'twitter:description', content: pageDescription.value },
    { name: 'twitter:image', content: ogImage.value },
    ...(shop.value?.lastVisit ? [{ property: 'article:modified_time', content: shop.value.lastVisit }] : []),
  ],
  script: shop.value
    ? [
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Restaurant',
            'name': shop.value.name,
            'description': pageDescription.value,
            'url': pageUrl.value,
            ...(shop.value.photo ? { image: `${SITE_URL}${shop.value.photo}` } : {}),
            ...(shop.value.genres.length ? { servesCuisine: shop.value.genres } : {}),
            ...(shop.value.address
              ? { address: { '@type': 'PostalAddress', 'streetAddress': shop.value.address, 'addressCountry': 'JP' } }
              : {}),
            ...(shop.value.phone ? { telephone: shop.value.phone } : {}),
            ...(shop.value.hours ? { openingHours: shop.value.hours } : {}),
            ...(shop.value.sourceUrl ? { sameAs: [shop.value.sourceUrl] } : {}),
          }).replace(/</g, '\\u003c'),
        },
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            'itemListElement': [
              { '@type': 'ListItem', 'position': 1, 'name': SITE_NAME, 'item': `${SITE_URL}/` },
              ...(shop.value.areas[0]
                ? [{ '@type': 'ListItem', 'position': 2, 'name': shop.value.areas[0], 'item': `${SITE_URL}/?area=${encodeURIComponent(shop.value.areas[0])}` }]
                : []),
              { '@type': 'ListItem', 'position': shop.value.areas[0] ? 3 : 2, 'name': shop.value.name, 'item': pageUrl.value },
            ],
          }).replace(/</g, '\\u003c'),
        },
      ]
    : [],
}))
</script>

<template>
  <div class="paper-texture min-h-dvh">
    <SiteHeader compact />

    <main v-if="shop" class="mx-auto w-full max-w-3xl px-4 sm:px-6">
      <nav class="flex items-center gap-2 py-5 text-[13px] text-ink-faint">
        <NuxtLink to="/" class="font-medium transition-colors hover:text-shu">
          つむログ
        </NuxtLink>
        <span aria-hidden="true">/</span>
        <NuxtLink v-if="shop.areas[0]" :to="`/?area=${encodeURIComponent(shop.areas[0])}`" class="font-medium transition-colors hover:text-shu">
          {{ shop.areas[0] }}
        </NuxtLink>
        <span v-if="shop.areas[0]" aria-hidden="true">/</span>
        <span class="truncate text-ink-soft">{{ shop.name }}</span>
      </nav>

      <article>
        <header>
          <p v-if="kicker" class="text-xs font-bold tracking-[0.28em] text-kin">
            {{ kicker }}
          </p>
          <h1 class="mt-3 font-serif text-3xl font-black leading-[1.35] tracking-wide sm:text-4xl sm:leading-[1.3]">
            {{ shop.name }}
          </h1>
          <p v-if="shop.catch" class="mt-3 font-serif text-lg font-semibold leading-relaxed text-shu">
            {{ shop.catch }}
          </p>
          <div class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-ink-faint">
            <span
              class="rounded-sm px-2 py-1 text-[11px] font-bold tracking-[0.16em]"
              :class="{
                'bg-emerald-800/10 text-emerald-900': shop.status === 'open',
                'bg-ink/8 text-ink-soft': shop.status === 'unknown',
                'bg-shu/10 text-shu-deep': shop.status === 'closed',
              }"
            >{{ statusLabel }}</span>
            <span v-if="shop.lastVisit">最終訪問 {{ formatDate(shop.lastVisit) }}</span>
            <span v-if="shop.visitCount > 1">全{{ shop.visitCount }}回訪問</span>
          </div>
        </header>

        <figure class="mt-7">
          <img
            v-if="shop.photo"
            :src="shop.photo"
            :alt="`${shop.name}の料理写真`"
            width="960"
            height="720"
            class="aspect-[4/3] w-full rounded-xl object-cover shadow-[0_24px_50px_-24px_rgba(38,32,26,0.55)] ring-1 ring-line"
            :class="{ 'grayscale-[55%]': shop.status === 'closed' }"
          >
          <figcaption class="mt-2.5 text-right text-xs text-ink-faint">
            写真：Instagram「@tsumu_log」投稿より
          </figcaption>
        </figure>

        <section class="article-body mt-8 text-[1.02rem] text-ink">
          <p v-for="(para, i) in shop.column" :key="i">
            {{ para }}
          </p>
        </section>

        <aside v-if="shop.comment" class="relative mt-10 rounded-xl bg-paper-deep/70 px-6 py-6 ring-1 ring-line sm:px-8">
          <span class="absolute -top-3 left-6 bg-paper px-2 text-[11px] font-bold tracking-[0.28em] text-kin">
            つむけんの一言
          </span>
          <p class="font-serif text-[1.05rem] font-semibold leading-[1.95]">
            「{{ shop.comment }}」
          </p>
        </aside>


        <section v-if="shop.photos.length" class="mt-10">
          <h2 class="flex items-center gap-3 font-serif text-lg font-bold tracking-wide">
            他の投稿写真
            <span class="h-px flex-1 bg-line" aria-hidden="true" />
          </h2>
          <ul class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <li v-for="photo in shop.photos" :key="photo.src">
              <a
                v-if="photo.url"
                :href="photo.url"
                target="_blank"
                rel="noopener noreferrer"
                class="group block"
              >
                <img
                  :src="photo.src"
                  :alt="photo.date ? `${shop.name}の投稿写真（${formatDate(photo.date)}）` : `${shop.name}の写真`"
                  width="800"
                  height="600"
                  loading="lazy"
                  class="aspect-[4/3] w-full rounded-lg object-cover ring-1 ring-line transition-transform duration-500 group-hover:scale-[1.02]"
                  :class="{ 'grayscale-[55%]': shop.status === 'closed' }"
                >
                <span v-if="photo.date" class="mt-1.5 block text-xs text-ink-faint">{{ formatDate(photo.date) }} の投稿</span>
              </a>
              <img
                v-else
                :src="photo.src"
                :alt="photo.date ? `${shop.name}の投稿写真（${formatDate(photo.date)}）` : `${shop.name}の写真`"
                width="800"
                height="600"
                loading="lazy"
                class="aspect-[4/3] w-full rounded-lg object-cover ring-1 ring-line"
              >
            </li>
          </ul>
        </section>

        <section class="mt-12">
          <h2 class="flex items-center gap-3 font-serif text-lg font-bold tracking-wide">
            店舗情報
            <span class="h-px flex-1 bg-line" aria-hidden="true" />
          </h2>
          <dl class="mt-4 divide-y divide-line border-y border-line">
            <div v-for="row in infoRows" :key="row.label" class="grid grid-cols-[6.5rem_1fr] gap-3 py-3 text-sm sm:grid-cols-[9rem_1fr]">
              <dt class="font-bold tracking-wider text-ink-soft">
                {{ row.label }}
              </dt>
              <dd class="leading-relaxed">
                {{ row.value }}
              </dd>
            </div>
          </dl>
          <p class="mt-3 text-xs leading-relaxed text-ink-faint">
            営業時間・定休日は変わることがあります。来店前に店舗へご確認ください。
          </p>

          <div class="mt-6 flex flex-wrap gap-2.5 text-sm">
            <a
              :href="mapsUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="rounded-full bg-ink px-5 py-2.5 font-bold tracking-wider text-paper transition-colors hover:bg-shu"
            >地図で開く</a>
            <a
              :href="searchUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="rounded-full border border-ink/40 px-5 py-2.5 font-bold tracking-wider transition-colors hover:border-shu hover:text-shu"
            >営業時間を調べる</a>
            <a
              v-if="shop.sourceUrl"
              :href="shop.sourceUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="rounded-full border border-line bg-card px-5 py-2.5 font-medium text-ink-soft transition-colors hover:border-kin hover:text-ink"
            >店舗ページを見る</a>
          </div>

          <div v-if="shop.status !== 'closed'" class="relative mt-8 rounded-xl bg-paper-deep/70 px-5 py-5 ring-1 ring-line sm:px-6">
            <span class="absolute -top-3 left-5 bg-paper px-2 text-[11px] font-bold tracking-[0.28em] text-kin">
              予約する
            </span>
            <span class="absolute -top-3 right-5 rounded-sm bg-shu px-1.5 py-0.5 text-[10px] font-black tracking-[0.2em] text-white">
              PR
            </span>
            <p class="text-sm leading-relaxed text-ink-soft">
              予約サイトでこの店を探せます。掲載がない場合もあります。
            </p>
            <div class="mt-4 flex flex-wrap gap-2.5 text-sm">
              <a
                :href="ikyuUrl"
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                class="rounded-full bg-shu px-5 py-2.5 font-bold tracking-wider text-white transition-colors hover:bg-shu-deep"
              >一休.comで予約を探す</a>
              <a
                :href="rettyUrl"
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                class="rounded-full border border-kin bg-card px-5 py-2.5 font-bold tracking-wider text-ink transition-colors hover:border-shu hover:text-shu"
              >Rettyでお店を探す</a>
            </div>
            <img src="https://www15.a8.net/0.gif?a8mat=4BIOXJ+GGEBOY+1OK+TR8TE" alt="" width="1" height="1" class="absolute h-px w-px opacity-0" aria-hidden="true">
            <img src="https://www15.a8.net/0.gif?a8mat=4BIOXJ+GFSW36+4EI4+BX3J6" alt="" width="1" height="1" class="absolute h-px w-px opacity-0" aria-hidden="true">
          </div>
        </section>

        <section v-if="shop.visits.length" class="mt-12">
          <h2 class="flex items-center gap-3 font-serif text-lg font-bold tracking-wide">
            Instagram投稿
            <span class="h-px flex-1 bg-line" aria-hidden="true" />
          </h2>
          <ul class="mt-4 divide-y divide-line border-y border-line">
            <li v-for="visit in shop.visits" :key="visit.date + (visit.url ?? '')">
              <a
                v-if="visit.url"
                :href="visit.url"
                target="_blank"
                rel="noopener noreferrer"
                class="group flex items-center justify-between py-3.5 text-sm"
              >
                <span class="font-medium">{{ formatDate(visit.date) }} の投稿</span>
                <span class="font-bold text-kin transition-colors group-hover:text-shu">見る →</span>
              </a>
              <span v-else class="block py-3.5 text-sm text-ink-faint">{{ formatDate(visit.date) }}</span>
            </li>
          </ul>
        </section>

        <div v-if="shop.tags.length" class="mt-8 flex flex-wrap gap-1.5">
          <span
            v-for="tag in shop.tags.slice(0, 12)"
            :key="tag"
            class="rounded-full bg-paper-deep px-2.5 py-1 text-xs text-ink-soft ring-1 ring-line"
          >#{{ tag }}</span>
        </div>
      </article>

      <section v-if="related.length" class="mt-16">
        <h2 class="flex items-center gap-3 font-serif text-xl font-bold tracking-wide">
          近くの店・似た店
          <span class="h-px flex-1 bg-line" aria-hidden="true" />
        </h2>
        <div class="mt-5 grid gap-5 sm:grid-cols-3">
          <ShopCard v-for="rel in related" :key="rel.id" :shop="rel" />
        </div>
      </section>

      <div class="mt-14 text-center">
        <NuxtLink
          to="/"
          class="inline-block rounded-full border border-ink/40 px-8 py-3 font-bold tracking-wider transition-colors hover:border-shu hover:bg-shu hover:text-white"
        >
          ← お店一覧に戻る
        </NuxtLink>
      </div>
    </main>

    <p v-else class="mx-auto mt-24 max-w-3xl px-4 text-center leading-loose text-ink-soft">
      お店が見つかりませんでした。<br>
      <NuxtLink to="/" class="font-bold text-shu underline underline-offset-4">
        お店一覧に戻る
      </NuxtLink>
    </p>

    <SiteFooter />
  </div>
</template>
