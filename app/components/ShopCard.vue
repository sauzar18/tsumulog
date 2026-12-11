<script setup lang="ts">
import type { Shop } from '~/types/shop'

const props = defineProps<{ shop: Shop }>()

const statusLabel = computed(() => {
  if (props.shop.status === 'open') return '営業確認済み'
  if (props.shop.status === 'closed') return '閉店'
  return '営業未確認'
})

const searchUrl = computed(() => {
  const q = encodeURIComponent(`${props.shop.name} ${props.shop.areas[0] ?? ''} 営業時間`)
  return `https://www.google.com/search?q=${q}`
})

const mapsUrl = computed(() => {
  const q = encodeURIComponent(props.shop.address ?? `${props.shop.name} ${props.shop.areas[0] ?? ''}`)
  return `https://www.google.com/maps/search/?api=1&query=${q}`
})
</script>

<template>
  <article class="rounded-2xl border border-amber-900/10 bg-white p-4 shadow-sm">
    <div class="flex items-start justify-between gap-3">
      <h2 class="text-lg font-bold leading-snug">{{ shop.name }}</h2>
      <span
        class="shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold"
        :class="{
          'bg-emerald-100 text-emerald-800': shop.status === 'open',
          'bg-stone-200 text-stone-600': shop.status === 'unknown',
          'bg-red-100 text-red-800': shop.status === 'closed',
        }"
      >{{ statusLabel }}</span>
    </div>

    <p class="mt-1 text-sm text-stone-600">
      <span v-if="shop.areas.length">📍 {{ shop.areas.join('・') }}</span>
      <span v-if="shop.genres.length">　🍽 {{ shop.genres.join('・') }}</span>
    </p>
    <p v-if="shop.address" class="mt-1 text-xs text-stone-500">{{ shop.address }}</p>
    <p v-if="shop.statusNote" class="mt-1 text-xs text-emerald-700">{{ shop.statusNote }}</p>

    <div v-if="shop.tags.length" class="mt-2 flex flex-wrap gap-1">
      <span v-for="tag in shop.tags.slice(0, 6)" :key="tag" class="rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-900">
        #{{ tag }}
      </span>
    </div>

    <p class="mt-3 text-xs text-stone-500">
      <template v-if="shop.lastVisit">最終訪問（投稿）: {{ shop.lastVisit }}<span v-if="shop.visitCount > 1">・{{ shop.visitCount }}回投稿</span></template>
      <template v-else>旧つむログ掲載店</template>
    </p>

    <div class="mt-3 flex flex-wrap gap-2 text-sm">
      <a
        v-if="shop.visits[0]?.url"
        :href="shop.visits[0].url"
        target="_blank"
        rel="noopener noreferrer"
        class="rounded-full bg-amber-700 px-3 py-1.5 font-semibold text-white"
      >Instagram投稿</a>
      <a :href="mapsUrl" target="_blank" rel="noopener noreferrer" class="rounded-full border border-amber-700 px-3 py-1.5 font-semibold text-amber-800">地図</a>
      <a :href="searchUrl" target="_blank" rel="noopener noreferrer" class="rounded-full border border-stone-300 px-3 py-1.5 text-stone-700">営業時間を調べる</a>
    </div>
  </article>
</template>
