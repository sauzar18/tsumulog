<script setup lang="ts">
import shopsData from '~~/data/shops.json'
import type { Shop } from '~/types/shop'

const route = useRoute()
const shops = shopsData as Shop[]
const shop = computed(() => shops.find(s => s.id === Number(route.params.id)))

const statusLabel = computed(() => {
  if (!shop.value) return ''
  if (shop.value.status === 'open') return '営業確認済み'
  if (shop.value.status === 'closed') return '閉店'
  return '営業未確認'
})

const paragraphs = computed(() => (shop.value?.article ?? '').split(/\n{2,}/).filter(Boolean))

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

useHead(() => ({
  title: shop.value ? `${shop.value.name} | つむログ` : 'つむログ',
  meta: [
    { name: 'description', content: paragraphs.value[0]?.slice(0, 120) ?? 'つむログの店舗紹介' },
    ...(shop.value?.photo ? [{ property: 'og:image', content: shop.value.photo }] : []),
  ],
}))
</script>

<template>
  <div class="mx-auto min-h-dvh w-full max-w-3xl px-4 pb-16">
    <nav class="py-4">
      <NuxtLink to="/" class="text-sm font-semibold text-amber-800">← つむログに戻る</NuxtLink>
    </nav>

    <article v-if="shop" class="overflow-hidden rounded-3xl border border-amber-900/10 bg-white shadow-sm">
      <img
        v-if="shop.photo"
        :src="shop.photo"
        :alt="`${shop.name}の投稿写真`"
        class="aspect-[4/3] w-full object-cover"
      >
      <div class="p-5 sm:p-8">
        <div class="flex items-start justify-between gap-3">
          <h1 class="text-2xl font-black leading-snug sm:text-3xl">{{ shop.name }}</h1>
          <span
            class="shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold"
            :class="{
              'bg-emerald-100 text-emerald-800': shop.status === 'open',
              'bg-stone-200 text-stone-600': shop.status === 'unknown',
              'bg-red-100 text-red-800': shop.status === 'closed',
            }"
          >{{ statusLabel }}</span>
        </div>

        <p class="mt-2 text-sm text-stone-600">
          <span v-if="shop.areas.length">📍 {{ shop.areas.join('・') }}</span>
          <span v-if="shop.genres.length">　🍽 {{ shop.genres.join('・') }}</span>
        </p>
        <p v-if="shop.address" class="mt-1 text-sm text-stone-500">{{ shop.address }}</p>
        <p v-if="shop.phone" class="mt-1 text-sm text-stone-500">📞 {{ shop.phone }}</p>
        <p v-if="shop.statusNote" class="mt-2 text-sm text-emerald-700">{{ shop.statusNote }}</p>

        <div v-if="shop.tags.length" class="mt-3 flex flex-wrap gap-1">
          <span v-for="tag in shop.tags.slice(0, 10)" :key="tag" class="rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-900">
            #{{ tag }}
          </span>
        </div>

        <section class="mt-6 space-y-4 leading-relaxed text-stone-800">
          <p v-for="(para, i) in paragraphs" :key="i">{{ para }}</p>
        </section>

        <section v-if="shop.visits.length" class="mt-8 border-t border-amber-900/10 pt-4">
          <h2 class="text-sm font-bold text-stone-700">Instagram投稿（{{ shop.visitCount }}回）</h2>
          <ul class="mt-2 space-y-1 text-sm">
            <li v-for="visit in shop.visits" :key="visit.date + (visit.url ?? '')">
              <a
                v-if="visit.url"
                :href="visit.url"
                target="_blank"
                rel="noopener noreferrer"
                class="font-semibold text-amber-800 underline"
              >{{ visit.date }} の投稿を見る</a>
              <span v-else class="text-stone-500">{{ visit.date }}</span>
            </li>
          </ul>
        </section>

        <div class="mt-6 flex flex-wrap gap-2 text-sm">
          <a :href="mapsUrl" target="_blank" rel="noopener noreferrer" class="rounded-full bg-amber-700 px-4 py-2 font-semibold text-white">地図で開く</a>
          <a :href="searchUrl" target="_blank" rel="noopener noreferrer" class="rounded-full border border-stone-300 px-4 py-2 text-stone-700">営業時間を調べる</a>
        </div>
      </div>
    </article>

    <p v-else class="mt-16 text-center text-stone-500">お店が見つかりませんでした。</p>
  </div>
</template>
