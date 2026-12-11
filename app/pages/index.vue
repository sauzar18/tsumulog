<script setup lang="ts">
import shopsData from '~~/data/shops.json'
import type { Shop } from '~/types/shop'

const shops = shopsData as Shop[]

const keyword = ref('')
const selectedArea = ref('')
const selectedGenre = ref('')
const statusFilter = ref<'not-closed' | 'open' | 'all'>('not-closed')
const sortBy = ref<'lastVisit' | 'visitCount' | 'name'>('lastVisit')
const visibleCount = ref(60)

function countBy(values: string[][]) {
  const map = new Map<string, number>()
  for (const list of values) for (const v of list) map.set(v, (map.get(v) ?? 0) + 1)
  return [...map.entries()].sort((a, b) => b[1] - a[1])
}

const areas = computed(() => countBy(shops.map(s => s.areas)).filter(([, n]) => n >= 2))
const genres = computed(() => countBy(shops.map(s => s.genres)))

const stats = computed(() => ({
  total: shops.length,
  open: shops.filter(s => s.status === 'open').length,
  closed: shops.filter(s => s.status === 'closed').length,
  unknown: shops.filter(s => s.status === 'unknown').length,
}))

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  const list = shops.filter((s) => {
    if (statusFilter.value === 'not-closed' && s.status === 'closed') return false
    if (statusFilter.value === 'open' && s.status !== 'open') return false
    if (selectedArea.value && !s.areas.includes(selectedArea.value)) return false
    if (selectedGenre.value && !s.genres.includes(selectedGenre.value)) return false
    if (kw) {
      const haystack = [s.name, ...s.areas, ...s.genres, ...s.tags, s.address ?? ''].join(' ').toLowerCase()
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

watch([keyword, selectedArea, selectedGenre, statusFilter, sortBy], () => {
  visibleCount.value = 60
})

function reset() {
  keyword.value = ''
  selectedArea.value = ''
  selectedGenre.value = ''
  statusFilter.value = 'not-closed'
}
</script>

<template>
  <div class="mx-auto min-h-dvh w-full max-w-5xl px-4 pb-16">
    <header class="py-8 text-center">
      <p class="text-4xl">🍶</p>
      <h1 class="mt-2 text-3xl font-black tracking-wide">つむログ</h1>
      <p class="mt-2 text-sm text-stone-600">
        Instagram「
        <a href="https://www.instagram.com/tsumu_log/" target="_blank" rel="noopener noreferrer" class="font-semibold text-amber-800 underline">@tsumu_log</a>
        」で訪れた飲食店を検索できます。閉店が判明した店は結果から除外します。
      </p>
      <p class="mt-2 text-xs text-stone-500">
        全{{ stats.total }}店（営業確認済み {{ stats.open }}店・未確認 {{ stats.unknown }}店・閉店 {{ stats.closed }}店）
      </p>
    </header>

    <section class="sticky top-0 z-10 -mx-4 border-b border-amber-900/10 bg-amber-50/95 px-4 py-3 backdrop-blur">
      <input
        v-model="keyword"
        type="search"
        placeholder="店名・エリア・料理名で検索（例：恵比寿 焼鳥）"
        class="w-full rounded-full border border-amber-900/20 bg-white px-4 py-3 text-base outline-none focus:border-amber-700"
      >
      <div class="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <select v-model="selectedArea" class="rounded-xl border border-amber-900/20 bg-white px-2 py-2 text-sm">
          <option value="">エリアすべて</option>
          <option v-for="[area, n] in areas" :key="area" :value="area">{{ area }}（{{ n }}）</option>
        </select>
        <select v-model="selectedGenre" class="rounded-xl border border-amber-900/20 bg-white px-2 py-2 text-sm">
          <option value="">ジャンルすべて</option>
          <option v-for="[genre, n] in genres" :key="genre" :value="genre">{{ genre }}（{{ n }}）</option>
        </select>
        <select v-model="statusFilter" class="rounded-xl border border-amber-900/20 bg-white px-2 py-2 text-sm">
          <option value="not-closed">閉店を除く</option>
          <option value="open">営業確認済みのみ</option>
          <option value="all">閉店も含める</option>
        </select>
        <select v-model="sortBy" class="rounded-xl border border-amber-900/20 bg-white px-2 py-2 text-sm">
          <option value="lastVisit">最近行った順</option>
          <option value="visitCount">投稿回数が多い順</option>
          <option value="name">店名順</option>
        </select>
      </div>
    </section>

    <p class="mt-4 text-sm text-stone-600">
      {{ filtered.length }}店が見つかりました
      <button v-if="keyword || selectedArea || selectedGenre" class="ml-2 font-semibold text-amber-800 underline" @click="reset">
        条件をリセット
      </button>
    </p>

    <main class="mt-3 grid gap-3 sm:grid-cols-2">
      <ShopCard v-for="shop in filtered.slice(0, visibleCount)" :key="shop.id" :shop="shop" />
    </main>

    <p v-if="filtered.length === 0" class="mt-10 text-center text-stone-500">
      条件に合う店がありませんでした。キーワードを変えてみてください。
    </p>

    <div v-if="filtered.length > visibleCount" class="mt-6 text-center">
      <button class="rounded-full bg-amber-700 px-6 py-3 font-semibold text-white" @click="visibleCount += 60">
        もっと見る（残り{{ filtered.length - visibleCount }}店）
      </button>
    </div>

    <footer class="mt-12 border-t border-amber-900/10 pt-4 text-center text-xs leading-relaxed text-stone-500">
      <p>店舗データはInstagram投稿（2014〜2026年）から抽出しています。店名・エリア・ジャンルは投稿内容からの推定を含むため、正確でない場合があります。</p>
      <p>営業状況は確認できた店のみ「営業確認済み」と表示しています。来店前に店舗へご確認ください。</p>
    </footer>
  </div>
</template>
