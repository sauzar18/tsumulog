<script setup lang="ts">
defineProps<{ compact?: boolean }>()

const { locale, t, setLocale } = useLocale()
</script>

<template>
  <header class="border-b border-line bg-paper/90 backdrop-blur">
    <div class="mx-auto flex w-full max-w-6xl items-center justify-between gap-1.5 px-3 py-3 sm:gap-2 sm:px-6">
      <NuxtLink to="/" class="shrink-0 transition-opacity hover:opacity-85" :aria-label="locale === 'en' ? 'Tsumulog home' : 'つむログ トップへ'">
        <SiteLogo :compact="compact" />
      </NuxtLink>
      <nav class="flex min-w-0 flex-1 items-center justify-end gap-1.5 text-sm sm:gap-4">
        <NuxtLink to="/" class="hidden min-h-11 items-center font-medium text-ink-soft transition-colors hover:text-shu sm:inline-flex">
          {{ t.findShops }}
        </NuxtLink>
        <NuxtLink to="/areas" class="hidden min-h-11 items-center font-medium text-ink-soft transition-colors hover:text-shu md:inline-flex">
          {{ t.areasTitle }}
        </NuxtLink>
        <NuxtLink to="/ie-nomi" class="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap px-0.5 text-[13px] font-bold text-ink-soft transition-colors hover:text-shu sm:px-0 sm:text-sm sm:font-medium">
          <span class="sm:hidden">{{ t.ieNomiShort }}</span>
          <span class="hidden sm:inline">{{ t.ieNomi }}</span>
        </NuxtLink>
        <div class="flex shrink-0 overflow-hidden rounded-full border border-ink/40 text-xs font-bold" role="group" aria-label="Language">
          <button
            type="button"
            class="min-h-11 px-2 py-2 sm:px-3 transition-colors"
            :class="locale === 'ja' ? 'bg-ink text-paper' : 'text-ink-soft hover:text-shu'"
            :aria-pressed="locale === 'ja'"
            @click="setLocale('ja')"
          >
            JA
          </button>
          <button
            type="button"
            class="min-h-11 px-2 py-2 sm:px-3 transition-colors"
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
          aria-label="Instagram @tsumu_log"
          class="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full border border-ink/70 px-2.5 py-2 text-xs font-bold tracking-wider transition-colors hover:border-shu hover:bg-shu hover:text-white sm:px-3.5"
        >
          <svg class="size-5 sm:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
          </svg>
          <span class="hidden sm:inline">Instagram<span class="hidden min-[560px]:inline"> @tsumu_log</span></span>
        </a>
      </nav>
    </div>
  </header>
</template>
