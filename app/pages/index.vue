<script setup lang="ts">
import shopsData from '~~/data/shops-summary.json'
import type { ShopSummary } from '~/types/shop'
import { shopPhotoSrcset, shopPhotoThumb } from '~/utils/images'
import { SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION, SITE_OG_IMAGE, SITE_NAME_EN, SITE_TITLE_EN, SITE_DESCRIPTION_EN } from '~/utils/site'
import { areaLabel, genreLabel } from '~/utils/i18n'

const { locale, t } = useLocale()

const shops = shopsData as ShopSummary[]

const route = useRoute()
const keyword = ref(typeof route.query.q === 'string' ? route.query.q : '')
const selectedArea = ref(typeof route.query.area === 'string' ? route.query.area : '')
const selectedGenre = ref(typeof route.query.genre === 'string' ? route.query.genre : '')

// 静的書き出しでは初期表示時にクエリが空のため、マウント後にURLから復元する
function applyQuery() {
  const params = new URLSearchParams(window.location.search)
  if (params.get('q')) keyword.value = params.get('q')!
  if (params.get('area')) selectedArea.value = params.get('area')!
  if (params.get('genre')) selectedGenre.value = params.get('genre')!
}
onMounted(() => {
  const hasQuery = Boolean(new URLSearchParams(window.location.search).toString())
  if (!hasQuery) restoreListState()
  else {
    // エリア等のクエリリンクで来た場合は復元せず、保留中の復元も解除する
    try {
      const raw = sessionStorage.getItem(LIST_STATE_KEY)
      if (raw) sessionStorage.setItem(LIST_STATE_KEY, JSON.stringify({ ...JSON.parse(raw), pendingReturn: undefined }))
    }
    catch { /* noop */ }
  }
  applyQuery()
  // ルーターがクエリを復元するタイミングに備えて次フレームでも適用する
  requestAnimationFrame(applyQuery)
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => {
  saveListState(true)
  window.removeEventListener('scroll', onScroll)
})
watch(() => route.query, () => {
  if (typeof route.query.area === 'string') selectedArea.value = route.query.area
  if (typeof route.query.genre === 'string') selectedGenre.value = route.query.genre
  if (typeof route.query.q === 'string') keyword.value = route.query.q
})
const statusFilter = ref<'not-closed' | 'open' | 'all'>('not-closed')
/** スマホ幅で検索エリアを折りたたむための開閉状態（PC幅では常に表示） */
const searchOpen = ref(true)
const sortBy = ref<'lastVisit' | 'visitCount' | 'name'>('lastVisit')
const visibleCount = ref(48)

function countBy(values: string[][]) {
  const map = new Map<string, number>()
  for (const list of values) for (const v of list) map.set(v, (map.get(v) ?? 0) + 1)
  return [...map.entries()].sort((a, b) => b[1] - a[1])
}

const areas = computed(() =>
  countBy(shops.map(s => s.areas))
    .filter(([, n]) => n >= 2)
    .sort((a, b) => (a[0] === 'その他' ? 1 : 0) - (b[0] === 'その他' ? 1 : 0) || b[1] - a[1] || a[0].localeCompare(b[0], 'ja')),
)
const genres = computed(() => countBy(shops.map(s => s.genres)))
const topAreas = computed(() => areas.value.slice(0, 10))
const topGenres = computed(() => genres.value.slice(0, 8))

const stats = computed(() => ({
  total: shops.length,
  open: shops.filter(s => s.status === 'open').length,
  closed: shops.filter(s => s.status === 'closed').length,
  unknown: shops.filter(s => s.status === 'unknown').length,
}))

/** ヒーローの写真帯：最近訪れた営業確認済みの店から */
const heroShops = computed(() =>
  shops
    .filter(s => s.status === 'open' && s.photo)
    .sort((a, b) => (b.lastVisit ?? '').localeCompare(a.lastVisit ?? ''))
    .slice(0, 8),
)

/** 折りたたみ時に表示する現在の検索条件の要約 */
const filterSummary = computed(() => {
  const parts: string[] = []
  if (keyword.value.trim()) parts.push(locale.value === 'en' ? `"${keyword.value.trim()}"` : `「${keyword.value.trim()}」`)
  if (selectedArea.value) parts.push(areaLabel(selectedArea.value, locale.value))
  if (selectedGenre.value) parts.push(genreLabel(selectedGenre.value, locale.value))
  if (statusFilter.value === 'open') parts.push(t.value.statusOpenOnly)
  if (statusFilter.value === 'all') parts.push(t.value.statusIncludeClosed)
  return parts.length ? parts.join(locale.value === 'en' ? ' · ' : '・') : t.value.searchSummaryDefault
})

const isFiltering = computed(() =>
  Boolean(keyword.value || selectedArea.value || selectedGenre.value || statusFilter.value !== 'not-closed'),
)

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  const list = shops.filter((s) => {
    if (statusFilter.value === 'not-closed' && s.status === 'closed') return false
    if (statusFilter.value === 'open' && s.status !== 'open') return false
    if (selectedArea.value && !s.areas.includes(selectedArea.value)) return false
    if (selectedGenre.value && !s.genres.includes(selectedGenre.value)) return false
    if (kw) {
      const haystack = [
        s.name, s.catch ?? '', s.catchEn ?? '',
        ...s.areas, ...s.areas.map(a => areaLabel(a, 'en')),
        ...s.genres, ...s.genres.map(g => genreLabel(g, 'en')),
        ...s.tags, s.address ?? '',
      ].join(' ').toLowerCase()
      if (!kw.split(/\s+/).every(word => haystack.includes(word))) return false
    }
    return true
  })
  return list.sort((a, b) => {
    if (sortBy.value === 'name') return a.name.localeCompare(b.name, 'ja')
    if (sortBy.value === 'visitCount') return b.visitCount - a.visitCount
    return (b.lastVisit ?? '').localeCompare(a.lastVisit ?? '')
  })
})

// 一覧の状態（絞り込み・表示件数・スクロール位置）を保持し、詳細から戻ったときに復元する
const LIST_STATE_KEY = 'tsumulog-list-state'
let restoring = false
let scrollTicking = false
let anchorId: number | null = null
let anchorOffset = 0

function saveListState(markReturn = false) {
  try {
    sessionStorage.setItem(LIST_STATE_KEY, JSON.stringify({
      keyword: keyword.value,
      area: selectedArea.value,
      genre: selectedGenre.value,
      status: statusFilter.value,
      sort: sortBy.value,
      visible: visibleCount.value,
      searchOpen: searchOpen.value,
      scrollY: window.scrollY,
      anchorId,
      anchorOffset,
      pendingReturn: markReturn || undefined,
    }))
  }
  catch { /* sessionStorage不可の環境では保持しない */ }
}

function restoreListState() {
  let raw: string | null = null
  try { raw = sessionStorage.getItem(LIST_STATE_KEY) }
  catch { return }
  if (!raw) return
  try {
    const state = JSON.parse(raw)
    restoring = true
    keyword.value = state.keyword ?? ''
    selectedArea.value = state.area ?? ''
    selectedGenre.value = state.genre ?? ''
    if (['not-closed', 'open', 'all'].includes(state.status)) statusFilter.value = state.status
    if (['lastVisit', 'visitCount', 'name'].includes(state.sort)) sortBy.value = state.sort
    visibleCount.value = Math.max(48, Number(state.visible) || 48)
    if (typeof state.searchOpen === 'boolean') searchOpen.value = state.searchOpen
    nextTick(() => { restoring = false })
    anchorId = state.anchorId ?? null
    anchorOffset = Number(state.anchorOffset) || 0
    if (state.pendingReturn && (anchorId || Number(state.scrollY) > 0)) {
      const y = Number(state.scrollY) || 0
      // クリックしたカードを目印に元の位置へ戻す。
      // 補正はレイアウトが落ち着くまでの短時間だけ行い、ユーザーが
      // スクロールし始めたら即座に打ち切って位置を上書きしない
      let cancelled = false
      const timers: ReturnType<typeof setTimeout>[] = []
      const cancel = () => {
        if (cancelled) return
        cancelled = true
        timers.forEach(clearTimeout)
        window.removeEventListener('wheel', cancel)
        window.removeEventListener('touchmove', cancel)
        window.removeEventListener('pointerdown', cancel)
        window.removeEventListener('keydown', cancel)
      }
      const align = () => {
        if (cancelled) return
        const card = anchorId
          ? document.querySelector(`article a[href="/shops/${anchorId}"]`)?.closest('article')
          : null
        const target = card
          ? window.scrollY + card.getBoundingClientRect().top - anchorOffset
          : y
        // ずれが小さいときは動かさない（微調整のがたつき防止）
        if (Math.abs(target - window.scrollY) > 2)
          window.scrollTo({ top: target, behavior: 'instant' as ScrollBehavior })
      }
      window.addEventListener('wheel', cancel, { passive: true })
      window.addEventListener('touchmove', cancel, { passive: true })
      window.addEventListener('pointerdown', cancel, { passive: true })
      window.addEventListener('keydown', cancel)
      nextTick(() => requestAnimationFrame(align))
      // Webフォント適用による文字の折り返し変化だけを短時間で吸収する
      document.fonts?.ready.then(align).catch(() => {})
      timers.push(setTimeout(align, 400))
      // 復元は最大1秒で終了し、リスナー・タイマーを全て解除する
      timers.push(setTimeout(cancel, 1000))
    }
    // 復元は一度だけ。次回以降の通常アクセスで勝手にスクロールしない
    sessionStorage.setItem(LIST_STATE_KEY, JSON.stringify({ ...state, pendingReturn: undefined }))
  }
  catch { restoring = false }
}

function onCardClick(event: MouseEvent) {
  const link = (event.target as HTMLElement).closest('a[href^="/shops/"]')
  const card = link?.closest('article')
  if (!link || !card) return
  anchorId = Number(link.getAttribute('href')!.split('/')[2]) || null
  anchorOffset = card.getBoundingClientRect().top
  saveListState(true)
}

function onScroll() {
  if (scrollTicking) return
  scrollTicking = true
  requestAnimationFrame(() => {
    scrollTicking = false
    saveListState()
  })
}

watch([keyword, selectedArea, selectedGenre, statusFilter, sortBy], () => {
  if (!restoring) visibleCount.value = 48
})
watch([keyword, selectedArea, selectedGenre, statusFilter, sortBy, visibleCount, searchOpen], () => saveListState())

function reset() {
  keyword.value = ''
  selectedArea.value = ''
  selectedGenre.value = ''
  statusFilter.value = 'not-closed'
}

function toggleArea(area: string) {
  selectedArea.value = selectedArea.value === area ? '' : area
}

function toggleGenre(genre: string) {
  selectedGenre.value = selectedGenre.value === genre ? '' : genre
}

useHead(() => ({
  title: locale.value === 'en' ? SITE_TITLE_EN : SITE_TITLE,
  htmlAttrs: { lang: locale.value },
  link: [
    { rel: 'canonical', href: `${SITE_URL}/` },
    { rel: 'alternate', hreflang: 'ja', href: `${SITE_URL}/` },
    { rel: 'alternate', hreflang: 'en', href: `${SITE_URL}/?lang=en` },
    { rel: 'alternate', hreflang: 'x-default', href: `${SITE_URL}/` },
  ],
  meta: [
    { name: 'description', content: locale.value === 'en' ? SITE_DESCRIPTION_EN : SITE_DESCRIPTION },
    { property: 'og:title', content: locale.value === 'en' ? SITE_TITLE_EN : SITE_TITLE },
    { property: 'og:description', content: locale.value === 'en' ? SITE_DESCRIPTION_EN : SITE_DESCRIPTION },
    { property: 'og:locale', content: locale.value === 'en' ? 'en_US' : 'ja_JP' },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: `${SITE_URL}/` },
    { property: 'og:image', content: SITE_OG_IMAGE },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: locale.value === 'en' ? 'Tsumulog — Great places, gathered on foot.' : 'つむログ — うまい店を、歩いて集めた記録。' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: locale.value === 'en' ? SITE_TITLE_EN : SITE_TITLE },
    { name: 'twitter:description', content: locale.value === 'en' ? SITE_DESCRIPTION_EN : SITE_DESCRIPTION },
    { name: 'twitter:image', content: SITE_OG_IMAGE },
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        'name': SITE_NAME,
        'url': `${SITE_URL}/`,
        'description': SITE_DESCRIPTION,
        'inLanguage': 'ja',
        'potentialAction': {
          '@type': 'SearchAction',
          'target': `${SITE_URL}/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      }).replace(/</g, '\\u003c'),
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        'name': 'つむログ 掲載店',
        'numberOfItems': shops.length,
        'itemListElement': shops
          .filter(shop => shop.status !== 'closed')
          .slice(0, 50)
          .map((shop, i) => ({
            '@type': 'ListItem',
            'position': i + 1,
            'name': shop.name,
            'url': `${SITE_URL}/shops/${shop.id}`,
          })),
      }).replace(/</g, '\\u003c'),
    },
  ],
}))
</script>

<template>
  <div class="paper-texture min-h-dvh">
    <SiteHeader />

    <!-- ヒーロー -->
    <section class="relative overflow-hidden">
      <div class="pointer-events-none absolute inset-y-0 right-0 hidden select-none items-center pr-6 lg:flex" aria-hidden="true">
        <p class="vertical-rl font-serif text-sm font-semibold text-ink-faint/70">
          {{ t.heroVertical }}
        </p>
      </div>
      <div class="mx-auto w-full max-w-6xl px-4 pb-10 pt-12 sm:px-6 sm:pt-16">
        <p class="text-xs font-bold tracking-[0.4em] text-shu">
          {{ t.heroKicker }}
        </p>
        <h1 class="mt-4 font-serif text-4xl font-black leading-[1.25] tracking-wide sm:text-5xl sm:leading-[1.2]">
          {{ t.heroTitle1 }}<br>
          {{ t.heroTitle2 }}
        </h1>
        <p class="mt-5 max-w-2xl leading-[1.95] text-ink-soft">
          {{ t.heroLead(stats.total) }}
        </p>
        <dl class="mt-8 flex flex-wrap gap-x-10 gap-y-3">
          <div>
            <dt class="text-[11px] font-bold tracking-[0.24em] text-ink-faint">{{ t.statListed }}</dt>
            <dd class="mt-0.5 font-serif text-2xl font-bold">
              {{ stats.total }}<span v-if="t.shopUnit" class="ml-1 text-sm font-semibold text-ink-soft">{{ t.shopUnit }}</span>
            </dd>
          </div>
          <div>
            <dt class="text-[11px] font-bold tracking-[0.24em] text-ink-faint">{{ t.statOpen }}</dt>
            <dd class="mt-0.5 font-serif text-2xl font-bold">
              {{ stats.open }}<span v-if="t.shopUnit" class="ml-1 text-sm font-semibold text-ink-soft">{{ t.shopUnit }}</span>
            </dd>
          </div>
          <div>
            <dt class="text-[11px] font-bold tracking-[0.24em] text-ink-faint">{{ t.statPeriod }}</dt>
            <dd class="mt-0.5 font-serif text-2xl font-bold">
              2014<span class="mx-1 text-sm font-semibold text-ink-soft">—</span>2026
            </dd>
          </div>
        </dl>
      </div>

      <!-- 写真帯 -->
      <div class="grid grid-cols-4 lg:grid-cols-8" aria-hidden="true">
        <img
          v-for="(shop, i) in heroShops"
          :key="shop.id"
          :src="shopPhotoThumb(shop.photo ?? '', 320)"
          :srcset="shopPhotoSrcset(shop.photo ?? '')"
          sizes="(min-width: 1024px) 144px, 25vw"
          alt=""
          :loading="i < 4 ? 'eager' : 'lazy'"
          :fetchpriority="i < 4 ? 'low' : undefined"
          decoding="async"
          width="320"
          height="240"
          class="aspect-[4/3] w-full object-cover"
        >
      </div>
    </section>

    <!-- 検索ツールバー -->
    <section class="sticky top-0 z-20 border-b border-line bg-paper/92 shadow-[0_10px_30px_-22px_rgba(38,32,26,0.5)] backdrop-blur">
      <div class="mx-auto w-full max-w-6xl px-4 py-3.5 sm:px-6">
        <!-- スマホ用：検索エリアの開閉バー（PC幅では非表示で常時展開） -->
        <button
          type="button"
          class="flex min-h-11 w-full min-w-0 items-center gap-2.5 overflow-hidden text-left lg:hidden"
          :aria-expanded="searchOpen"
          aria-controls="search-panel"
          @click="searchOpen = !searchOpen"
        >
          <span class="shrink-0 text-shu">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></svg>
          </span>
          <span class="min-w-0 truncate text-sm font-bold tracking-wider">{{ t.searchToggle }}</span>
          <span class="min-w-0 flex-1 truncate text-[13px] text-ink-faint">{{ filterSummary }}</span>
          <span v-if="isFiltering" class="shrink-0 rounded-full bg-shu px-2 py-0.5 text-[11px] font-bold text-white">{{ filtered.length }}{{ t.shopUnit }}</span>
          <span class="flex shrink-0 items-center gap-1 text-[13px] font-bold text-ink-soft">
            {{ searchOpen ? t.close : t.open }}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" class="transition-transform duration-300" :class="{ 'rotate-180': searchOpen }"><path d="m5 9 7 7 7-7" /></svg>
          </span>
        </button>

        <div id="search-panel" :class="searchOpen ? 'mt-3.5 block lg:mt-0' : 'hidden lg:block'">
        <div class="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <label class="relative block flex-1 lg:min-w-60">
            <span class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></svg>
            </span>
            <input
              v-model="keyword"
              type="search"
              :aria-label="t.searchLabel"
              :placeholder="t.searchPlaceholder"
              class="w-full rounded-full border border-line bg-card py-3 pl-11 pr-4 text-base shadow-inner outline-none transition-colors placeholder:text-ink-faint focus:border-kin"
            >
          </label>
          <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:flex lg:w-auto lg:shrink">
            <select v-model="selectedArea" :aria-label="t.areaFilterLabel" class="select-pill min-h-11 w-full min-w-0 cursor-pointer rounded-full border border-line bg-card py-2.5 pl-4 text-sm outline-none transition-colors focus:border-kin">
              <option value="">{{ t.allAreas }}</option>
              <option v-for="[area, n] in areas" :key="area" :value="area">{{ areaLabel(area, locale) }} ({{ n }})</option>
            </select>
            <select v-model="selectedGenre" :aria-label="t.genreFilterLabel" class="select-pill min-h-11 w-full min-w-0 cursor-pointer rounded-full border border-line bg-card py-2.5 pl-4 text-sm outline-none transition-colors focus:border-kin">
              <option value="">{{ t.allGenres }}</option>
              <option v-for="[genre, n] in genres" :key="genre" :value="genre">{{ genreLabel(genre, locale) }} ({{ n }})</option>
            </select>
            <select v-model="statusFilter" :aria-label="t.statusFilterLabel" class="select-pill min-h-11 w-full min-w-0 cursor-pointer rounded-full border border-line bg-card py-2.5 pl-4 text-sm outline-none transition-colors focus:border-kin">
              <option value="not-closed">{{ t.statusNotClosed }}</option>
              <option value="open">{{ t.statusOpenOnly }}</option>
              <option value="all">{{ t.statusIncludeClosed }}</option>
            </select>
            <select v-model="sortBy" :aria-label="t.sortLabel" class="select-pill min-h-11 w-full min-w-0 cursor-pointer rounded-full border border-line bg-card py-2.5 pl-4 text-sm outline-none transition-colors focus:border-kin">
              <option value="lastVisit">{{ t.sortRecent }}</option>
              <option value="visitCount">{{ t.sortVisits }}</option>
              <option value="name">{{ t.sortName }}</option>
            </select>
          </div>
        </div>

        <div class="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6">
          <button
            v-for="[area, n] in topAreas"
            :key="area"
            class="min-h-11 shrink-0 rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors"
            :class="selectedArea === area
              ? 'border-shu bg-shu text-white'
              : 'border-line bg-card text-ink-soft hover:border-kin hover:text-ink'"
            @click="toggleArea(area)"
          >
            {{ areaLabel(area, locale) }}<span class="ml-1 text-[11px] opacity-70">{{ n }}</span>
          </button>
          <span class="mx-1 w-px shrink-0 bg-line" aria-hidden="true" />
          <button
            v-for="[genre, n] in topGenres"
            :key="genre"
            class="min-h-11 shrink-0 rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors"
            :class="selectedGenre === genre
              ? 'border-ink bg-ink text-paper'
              : 'border-line bg-card text-ink-soft hover:border-kin hover:text-ink'"
            @click="toggleGenre(genre)"
          >
            {{ genreLabel(genre, locale) }}<span class="ml-1 text-[11px] opacity-70">{{ n }}</span>
          </button>
        </div>
        </div>
      </div>
    </section>

    <main class="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <div class="mt-8 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 class="font-serif text-xl font-bold tracking-wide">
          {{ isFiltering ? t.results : t.recentShops }}
        </h2>
        <p class="text-sm text-ink-faint">
          {{ filtered.length }}{{ t.shopUnit }}{{ locale === 'en' ? ' places' : '' }}
          <button v-if="isFiltering" class="ml-2 font-bold text-shu underline underline-offset-4" @click="reset">
            {{ t.resetFilters }}
          </button>
        </p>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" @click.capture="onCardClick">
        <ShopCard v-for="shop in filtered.slice(0, visibleCount)" :key="shop.id" :shop="shop" />
      </div>

      <p v-if="filtered.length === 0" class="mt-16 text-center leading-loose text-ink-soft">
        {{ t.noResults1 }}<br>
        {{ t.noResults2 }}
      </p>

      <div v-if="filtered.length > visibleCount" class="mt-12 text-center">
        <button
          class="rounded-full bg-ink px-8 py-3.5 font-bold tracking-wider text-paper transition-colors hover:bg-shu"
          @click="visibleCount += 48"
        >
          {{ t.showMore(filtered.length - visibleCount) }}
        </button>
      </div>

      <section class="mt-20">
        <h2 class="flex items-center gap-3 font-serif text-xl font-bold tracking-wide">
          <NuxtLink to="/areas" class="transition-colors hover:text-shu">{{ t.areasTitle }}</NuxtLink>
          <span class="h-px flex-1 bg-line" aria-hidden="true" />
        </h2>
        <AreaLinks class="mt-5" />
      </section>
    </main>

    <SiteFooter />
  </div>
</template>
