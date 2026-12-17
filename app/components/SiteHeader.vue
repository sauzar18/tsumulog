<script setup lang="ts">
defineProps<{ compact?: boolean }>()

const { locale, t, setLocale } = useLocale()
</script>

<template>
  <header class="border-b border-line bg-paper/90 backdrop-blur">
    <div class="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
      <NuxtLink to="/" class="shrink-0 transition-opacity hover:opacity-85" :aria-label="locale === 'en' ? 'Tsumulog home' : 'つむログ トップへ'">
        <SiteLogo :compact="compact" />
      </NuxtLink>
      <nav class="flex min-w-0 flex-1 items-center justify-end gap-2 text-sm sm:gap-4">
        <NuxtLink to="/" class="hidden min-h-11 items-center font-medium text-ink-soft transition-colors hover:text-shu sm:inline-flex">
          {{ t.findShops }}
        </NuxtLink>
        <NuxtLink to="/ie-nomi" class="hidden min-h-11 items-center font-medium text-ink-soft transition-colors hover:text-shu md:inline-flex">
          {{ t.ieNomi }}
        </NuxtLink>
        <div class="flex shrink-0 overflow-hidden rounded-full border border-ink/40 text-xs font-bold" role="group" aria-label="Language">
          <button
            type="button"
            class="min-h-11 px-2.5 py-2 sm:px-3 transition-colors"
            :class="locale === 'ja' ? 'bg-ink text-paper' : 'text-ink-soft hover:text-shu'"
            :aria-pressed="locale === 'ja'"
            @click="setLocale('ja')"
          >
            JA
          </button>
          <button
            type="button"
            class="min-h-11 px-2.5 py-2 sm:px-3 transition-colors"
            :class="locale === 'en' ? 'bg-ink text-paper' : 'text-ink-soft hover:text-shu'"
            :aria-pressed="locale === 'en'"
            @click="setLocale('en')"
          >
            EN
          </button>
        </div>
        <a
          href="https://www.instagram.com/tsumu_log/"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex min-h-11 min-w-0 items-center whitespace-nowrap rounded-full border border-ink/70 px-2.5 py-2 text-xs sm:px-3.5 font-bold tracking-wider transition-colors hover:border-shu hover:bg-shu hover:text-white"
        >
          <span class="truncate">Instagram<span class="hidden min-[560px]:inline"> @tsumu_log</span></span>
        </a>
      </nav>
    </div>
  </header>
</template>
