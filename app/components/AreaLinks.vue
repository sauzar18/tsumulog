<script setup lang="ts">
import { AREAS } from '~/utils/areas'
import { areaLabel } from '~/utils/i18n'

/** エリア別ページへのリンク集 */
const props = defineProps<{ limit?: number, exclude?: string }>()

const { locale } = useLocale()
const areas = computed(() => AREAS.filter(a => a.slug !== props.exclude).slice(0, props.limit))
</script>

<template>
  <ul class="flex flex-wrap gap-2">
    <li v-for="area in areas" :key="area.slug">
      <NuxtLink
        :to="`/areas/${area.slug}`"
        class="inline-flex min-h-11 items-center rounded-full border border-line bg-card px-4 py-2 text-[13px] font-medium text-ink-soft transition-colors hover:border-kin hover:text-ink"
      >
        {{ areaLabel(area.name, locale) }}
      </NuxtLink>
    </li>
  </ul>
</template>
