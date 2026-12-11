<script setup lang="ts">
import type { Shop } from '~/types/shop'

const props = defineProps<{ shop: Shop }>()

const kicker = computed(() => {
  const parts = [...props.shop.areas.slice(0, 2), ...props.shop.genres.slice(0, 2)]
  return parts.join('　/　')
})

const excerpt = computed(() => props.shop.column[0] ?? '')

const visitLabel = computed(() => {
  if (!props.shop.lastVisit) return '旧つむログ掲載店'
  const [y, m] = props.shop.lastVisit.split('-')
  const base = `${y}年${Number(m)}月に訪問`
  return props.shop.visitCount > 1 ? `${base}・全${props.shop.visitCount}回` : base
})
</script>

<template>
  <article class="shop-card group flex flex-col overflow-hidden rounded-xl bg-card shadow-[0_1px_2px_rgba(38,32,26,0.06),0_10px_30px_-18px_rgba(38,32,26,0.35)] ring-1 ring-line transition-shadow hover:shadow-[0_2px_4px_rgba(38,32,26,0.08),0_18px_40px_-18px_rgba(38,32,26,0.45)]">
    <NuxtLink :to="`/shops/${shop.id}`" class="relative block overflow-hidden">
      <img
        v-if="shop.photo"
        :src="shop.photo"
        :alt="`${shop.name}の料理写真`"
        loading="lazy"
        width="960"
        height="720"
        class="aspect-[4/3] w-full object-cover"
        :class="{ 'grayscale-[55%]': shop.status === 'closed' }"
      >
      <span
        v-if="shop.status === 'closed'"
        class="absolute left-3 top-3 rounded-sm bg-ink/85 px-2 py-1 text-[11px] font-bold tracking-[0.2em] text-paper"
      >閉店</span>
      <span
        v-else-if="shop.status === 'unknown'"
        class="absolute left-3 top-3 rounded-sm bg-paper/90 px-2 py-1 text-[11px] font-bold tracking-[0.14em] text-ink-soft"
      >営業未確認</span>
      <span class="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink/35 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
    </NuxtLink>

    <div class="flex flex-1 flex-col p-5">
      <p v-if="kicker" class="text-[11px] font-bold tracking-[0.22em] text-kin">
        {{ kicker }}
      </p>
      <h2 class="mt-1.5 font-serif text-[1.35rem] font-bold leading-snug">
        <NuxtLink :to="`/shops/${shop.id}`" class="transition-colors hover:text-shu">
          {{ shop.name }}
        </NuxtLink>
      </h2>
      <p v-if="shop.catch" class="mt-1 font-serif text-sm font-semibold leading-relaxed text-shu">
        {{ shop.catch }}
      </p>
      <p v-if="excerpt" class="mt-2.5 line-clamp-3 text-sm leading-[1.85] text-ink-soft">
        {{ excerpt }}
      </p>

      <div class="mt-auto flex items-center justify-between gap-3 pt-4">
        <span class="text-xs tracking-wider text-ink-faint">{{ visitLabel }}</span>
        <NuxtLink
          :to="`/shops/${shop.id}`"
          class="shrink-0 text-sm font-bold text-ink underline decoration-kin decoration-2 underline-offset-4 transition-colors hover:text-shu hover:decoration-shu"
        >
          記事を読む
        </NuxtLink>
      </div>
    </div>
  </article>
</template>
