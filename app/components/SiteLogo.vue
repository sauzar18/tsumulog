<script setup lang="ts">
withDefaults(defineProps<{
  /** paper = 暗い背景用 */
  tone?: 'ink' | 'paper'
  /** サブコピーを出さない */
  compact?: boolean
}>(), { tone: 'ink', compact: false })
</script>

<template>
  <span class="flex items-center gap-3">
    <!-- ロゴマーク：朱の判子に、湯気の立つ器と箸 -->
    <svg
      class="size-11 shrink-0 drop-shadow-[0_2px_6px_rgba(178,58,42,0.35)]"
      viewBox="0 0 48 48"
      role="img"
      aria-label="つむログ"
    >
      <rect x="2" y="2" width="44" height="44" rx="11" fill="#b23a2a" />
      <rect x="5.5" y="5.5" width="37" height="37" rx="8.5" fill="none" stroke="#faf6ee" stroke-opacity="0.45" stroke-width="1" />
      <!-- 湯気 -->
      <path d="M17.5 17c-2.2-2.4 2.2-3.4 0-6" fill="none" stroke="#faf6ee" stroke-width="2.1" stroke-linecap="round" />
      <path d="M24.5 17c-2.2-2.4 2.2-3.4 0-6" fill="none" stroke="#faf6ee" stroke-width="2.1" stroke-linecap="round" />
      <!-- 箸 -->
      <path d="M37.5 9.5 28 23" stroke="#e9c88f" stroke-width="2.4" stroke-linecap="round" />
      <path d="M40.5 13.5 31.5 24" stroke="#e9c88f" stroke-width="2.4" stroke-linecap="round" />
      <!-- 器 -->
      <path d="M10.5 24h27c-.9 6.4-5.8 10.4-13.5 10.4S11.4 30.4 10.5 24Z" fill="#faf6ee" />
      <path d="M16.5 29.6c2.2 1.7 13.8 1.7 15 0" fill="none" stroke="#a97c2f" stroke-width="1.8" stroke-linecap="round" />
      <rect x="18.5" y="37" width="11" height="2.2" rx="1.1" fill="#faf6ee" />
    </svg>
    <span class="leading-tight">
      <span
        class="block font-serif text-[22px] font-black tracking-[0.14em]"
        :class="tone === 'paper' ? 'text-paper' : 'text-ink'"
      >つむ<span class="text-shu" :class="tone === 'paper' ? 'text-[#e9c88f]' : ''">ログ</span></span>
      <span
        v-if="!compact"
        class="mt-0.5 flex items-center gap-1.5 text-[9px] font-bold tracking-[0.3em]"
        :class="tone === 'paper' ? 'text-paper/60' : 'text-ink-faint'"
      >
        <span class="inline-block h-px w-3 bg-kin" aria-hidden="true" />
        TSUMULOG
        <span class="inline-block h-px w-3 bg-kin" aria-hidden="true" />
      </span>
    </span>
  </span>
</template>
