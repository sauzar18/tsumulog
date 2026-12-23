<script setup lang="ts">
import { SITE_URL, SITE_NAME, SITE_NAME_EN, SITE_OG_IMAGE } from '~/utils/site'
import { areaLabel, genreLabel } from '~/utils/i18n'
import { shopPhotoSrcset, shopPhotoThumb } from '~/utils/images'

const { locale, t } = useLocale()

const { data: areas } = await useFetch('/api/areas', { key: 'areas', default: () => [] })

const pageUrl = `${SITE_URL}/areas`
const pageTitle = computed(() => `${t.value.areasTitle} | ${locale.value === 'en' ? SITE_NAME_EN : SITE_NAME}`)

useHead(() => ({
  title: pageTitle.value,
  htmlAttrs: { lang: locale.value },
  link: [{ rel: 'canonical', href: pageUrl }],
  meta: [
    { name: 'description', content: t.value.areasLead },
    { property: 'og:title', content: pageTitle.value },
    { property: 'og:description', content: t.value.areasLead },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: pageUrl },
    { property: 'og:image', content: SITE_OG_IMAGE },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: pageTitle.value },
    { name: 'twitter:description', content: t.value.areasLead },
    { name: 'twitter:image', content: SITE_OG_IMAGE },
  ],
}))
</script>

<template>
  <div class="paper-texture min-h-dvh">
    <SiteHeader />
    <main class="mx-auto w-full max-w-6xl px-4 pb-4 pt-10 sm:px-6 sm:pt-14">
      <p class="text-xs font-bold tracking-[0.3em] text-kin">AREA</p>
      <h1 class="mt-3 font-serif text-3xl font-black leading-snug sm:text-4xl">{{ t.areasTitle }}</h1>
      <p class="mt-4 max-w-2xl leading-[1.95] text-ink-soft">{{ t.areasLead }}</p>

      <ul class="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <li v-for="area in areas" :key="area.slug">
          <NuxtLink
            :to="`/areas/${area.slug}`"
            class="group block h-full overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-line transition-shadow hover:shadow-md"
          >
            <img
              v-if="area.photo"
              :src="shopPhotoThumb(area.photo, 320)"
              :srcset="shopPhotoSrcset(area.photo)"
              sizes="(min-width: 1024px) 270px, (min-width: 640px) 33vw, 50vw"
              alt=""
              loading="lazy"
              decoding="async"
              width="320"
              height="240"
              class="aspect-[4/3] w-full object-cover"
            >
            <div class="p-4">
              <h2 class="font-serif text-lg font-bold leading-snug transition-colors group-hover:text-shu">
                {{ areaLabel(area.name, locale) }}
                <span class="ml-1 whitespace-nowrap text-sm font-semibold text-ink-soft">{{ t.areaCount(area.count) }}</span>
              </h2>
              <p class="mt-1.5 text-xs leading-relaxed text-ink-faint">
                {{ area.genres.slice(0, 3).map(([g]) => genreLabel(g, locale)).join(locale === 'en' ? ', ' : '・') }}
              </p>
            </div>
          </NuxtLink>
        </li>
      </ul>
    </main>
    <SiteFooter />
  </div>
</template>
