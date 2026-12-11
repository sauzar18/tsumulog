<script setup lang="ts">
defineProps<{ compact?: boolean }>()
</script>

<template>
  <header class="border-b border-line bg-paper/90 backdrop-blur">
    <div class="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
      <NuxtLink to="/" class="shrink-0 transition-opacity hover:opacity-85" aria-label="つむログ トップへ">
        <SiteLogo :compact="compact" />
      </NuxtLink>
      <nav class="flex items-center gap-4 text-sm">
        <NuxtLink to="/" class="hidden font-medium text-ink-soft transition-colors hover:text-shu sm:block">
          お店を探す
        </NuxtLink>
        <a
          href="https://www.instagram.com/tsumu_log/"
          target="_blank"
          rel="noopener noreferrer"
          class="whitespace-nowrap rounded-full border border-ink/70 px-3.5 py-1.5 text-xs font-bold tracking-wider transition-colors hover:border-shu hover:bg-shu hover:text-white"
        >
          Instagram<span class="hidden min-[420px]:inline"> @tsumu_log</span>
        </a>
      </nav>
    </div>
  </header>
</template>
