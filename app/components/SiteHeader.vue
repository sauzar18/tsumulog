<script setup lang="ts">
defineProps<{ compact?: boolean }>()
</script>

<template>
  <header class="border-b border-line bg-paper/90 backdrop-blur">
    <div class="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
      <NuxtLink to="/" class="group flex items-center gap-3">
        <span class="grid size-10 shrink-0 place-items-center rounded-full bg-ink font-serif text-lg font-bold text-paper transition-colors group-hover:bg-shu">
          つ
        </span>
        <span class="leading-tight">
          <span class="block font-serif text-xl font-black tracking-[0.18em]">つむログ</span>
          <span v-if="!compact" class="block text-[10px] tracking-[0.28em] text-ink-faint">TSUMULOG — GOURMET RECORD</span>
        </span>
      </NuxtLink>
      <nav class="flex items-center gap-4 text-sm">
        <NuxtLink to="/" class="hidden font-medium text-ink-soft transition-colors hover:text-shu sm:block">
          お店を探す
        </NuxtLink>
        <a
          href="https://www.instagram.com/tsumu_log/"
          target="_blank"
          rel="noopener noreferrer"
          class="rounded-full border border-ink/70 px-3.5 py-1.5 text-xs font-bold tracking-wider transition-colors hover:border-shu hover:bg-shu hover:text-white"
        >
          Instagram @tsumu_log
        </a>
      </nav>
    </div>
  </header>
</template>
