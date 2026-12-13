<script setup lang="ts">
import type { Shop, ShopSummary } from '~/types/shop'
import { areaLabel, genreLabel, shopCatch, shopColumn } from '~/utils/i18n'
import { shopPhotoSrcset, shopPhotoThumb } from '~/utils/images'

const { locale, t } = useLocale()

const props = defineProps<{ shop: ShopSummary | Shop }>()

const kicker = computed(() => {
  const parts = [
    ...props.shop.areas.slice(0, 2).map(a => areaLabel(a, locale.value)),
    ...props.shop.genres.slice(0, 2).map(g => genreLabel(g, locale.value)),
  ]
  return parts.join(locale.value === 'en' ? ' / ' : '　/　')
})

const catchText = computed(() => shopCatch(props.shop, locale.value))
const excerpt = computed(() => 'excerpt' in props.shop
  ? (locale.value === 'en' ? props.shop.excerptEn : props.shop.excerpt)
  : (shopColumn(props.shop, locale.value)[0] ?? ''))

const visitLabel = computed(() => {
  if (!props.shop.lastVisit) return t.value.legacyShop
  const [y, m] = props.shop.lastVisit.split('-')
  const base = t.value.visitedIn(y!, Number(m))
  return props.shop.visitCount > 1 ? `${base} · ${t.value.visitsTotal(props.shop.visitCount)}` : base
})
</script>

<template>
  <article class="shop-card group flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_1px_2px_rgba(38,32,26,0.06),0_10px_30px_-18px_rgba(38,32,26,0.35)] ring-1 ring-line transition-shadow hover:shadow-[0_2px_4px_rgba(38,32,26,0.08),0_18px_40px_-18px_rgba(38,32,26,0.45)]">
    <NuxtLink :to="`/shops/${shop.id}`" class="relative block overflow-hidden" :aria-label="`${shop.name} — ${t.readArticle}`">
      <img
        v-if="shop.photo"
        :src="shopPhotoThumb(shop.photo, 560)"
        :srcset="shopPhotoSrcset(shop.photo)"
        sizes="(min-width: 1024px) 365px, (min-width: 640px) 50vw, calc(100vw - 2rem)"
        :alt="t.photoAlt(shop.name)"
        loading="lazy"
        decoding="async"
        width="560"
        height="420"
        class="aspect-[4/3] w-full object-cover"
        :class="{ 'grayscale-[55%]': shop.status === 'closed' }"
      >
      <span
        v-if="shop.status === 'closed'"
        class="absolute left-3 top-3 rounded-sm bg-ink/85 px-2 py-1 text-[11px] font-bold tracking-[0.2em] text-paper"
      >{{ t.closed }}</span>
      <span
        v-else-if="shop.status === 'unknown'"
        class="absolute left-3 top-3 rounded-sm bg-paper/90 px-2 py-1 text-[11px] font-bold tracking-[0.14em] text-ink-soft"
      >{{ t.unknown }}</span>
      <span class="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink/35 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
    </NuxtLink>

    <div class="flex flex-1 flex-col p-5">
      <p v-if="kicker" class="text-[11px] font-bold tracking-[0.22em] text-kin [overflow-wrap:anywhere]">
        {{ kicker }}
      </p>
      <h2 class="mt-1.5 font-serif text-[1.35rem] font-bold leading-snug [overflow-wrap:anywhere]">
        <NuxtLink :to="`/shops/${shop.id}`" :aria-label="`${shop.name} — ${t.readArticle}`" class="transition-colors hover:text-shu">
          {{ shop.name }}
        </NuxtLink>
      </h2>
      <p v-if="catchText" class="mt-1 font-serif text-sm font-semibold leading-relaxed text-shu [overflow-wrap:anywhere]">
        {{ catchText }}
      </p>
      <p v-if="excerpt" class="mt-2.5 line-clamp-3 text-sm leading-[1.85] text-ink-soft [overflow-wrap:anywhere]">
        {{ excerpt }}
      </p>

      <div class="mt-auto flex items-center justify-between gap-3 pt-4">
        <span class="text-xs tracking-wider text-ink-faint">{{ visitLabel }}</span>
        <NuxtLink
          :to="`/shops/${shop.id}`"
          :aria-label="`${shop.name} — ${t.readArticle}`"
          class="inline-flex min-h-11 shrink-0 items-center text-sm font-bold text-ink underline decoration-kin decoration-2 underline-offset-4 transition-colors hover:text-shu hover:decoration-shu"
        >
          {{ t.readArticle }}
        </NuxtLink>
      </div>
    </div>
  </article>
</template>
