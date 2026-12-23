<script setup lang="ts">
import type { NuxtError } from '#app'
import { SITE_NAME, SITE_NAME_EN } from '~/utils/site'

const props = defineProps<{ error: NuxtError }>()

const { locale, t } = useLocale()

const isNotFound = computed(() => props.error.statusCode === 404)
const title = computed(() => isNotFound.value ? t.value.errorNotFoundTitle : t.value.errorOtherTitle)
const lead = computed(() => isNotFound.value ? t.value.errorNotFoundLead : t.value.errorOtherLead)

useHead(() => ({
  title: `${title.value} | ${locale.value === 'en' ? SITE_NAME_EN : SITE_NAME}`,
  htmlAttrs: { lang: locale.value },
  meta: [{ name: 'robots', content: 'noindex' }],
}))
</script>

<template>
  <div class="paper-texture flex min-h-dvh flex-col">
    <SiteHeader />

    <main class="mx-auto w-full max-w-3xl flex-1 px-4 py-20 text-center sm:px-6 sm:py-28">
      <p class="font-serif text-6xl font-black tracking-wider text-shu sm:text-7xl">
        {{ error.statusCode }}
      </p>
      <h1 class="mt-5 font-serif text-2xl font-black leading-snug tracking-wide sm:text-3xl">
        {{ title }}
      </h1>
      <p class="mx-auto mt-4 max-w-xl leading-[1.95] text-ink-soft">
        {{ lead }}
      </p>

      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <NuxtLink to="/" class="inline-flex min-h-11 items-center rounded-full bg-ink px-7 py-3 font-bold tracking-wider text-paper transition-colors hover:bg-shu">
          {{ t.findShops }}
        </NuxtLink>
        <NuxtLink to="/ie-nomi" class="inline-flex min-h-11 items-center rounded-full border border-ink/40 px-7 py-3 font-bold tracking-wider transition-colors hover:border-shu hover:text-shu">
          {{ t.ieNomi }}
        </NuxtLink>
      </div>

      <section class="mt-14">
        <h2 class="font-serif text-base font-bold tracking-wide">
          {{ t.errorAreas }}
        </h2>
        <AreaLinks class="mt-4 justify-center" :limit="7" />
      </section>
    </main>

    <SiteFooter />
  </div>
</template>
