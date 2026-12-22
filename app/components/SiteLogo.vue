<script setup lang="ts">
withDefaults(defineProps<{
  /** paper = 暗い背景用 */
  tone?: 'ink' | 'paper'
  /** サブコピーを出さない */
  compact?: boolean
}>(), { tone: 'ink', compact: false })
</script>

<template>
  <span class="flex items-center gap-2 sm:gap-3">
    <!-- ロゴマーク：朱の判子に、徳利とお猪口（G案） -->
    <svg
      class="size-9 shrink-0 sm:size-11 drop-shadow-[0_2px_6px_rgba(178,58,42,0.35)]"
      viewBox="0 0 52 52"
      role="img"
      aria-label="つむログ"
    >
      <rect x="2" y="2" width="48" height="48" rx="12" fill="#b23a2a"/>
      <rect x="6" y="6" width="40" height="40" rx="9" fill="none" stroke="#faf6ee" stroke-opacity="0.45"/>
      <!-- 徳利 -->
      <rect x="19.5" y="10.5" width="7" height="2.6" rx="1.3" fill="#faf6ee"/>
      <path d="M21 13.1c0 3.2-4.6 5.2-4.6 10.4 0 7.8 3 12.6 6.6 12.6s6.6-4.8 6.6-12.6c0-5.2-4.6-7.2-4.6-10.4Z" fill="#faf6ee"/>
      <text x="23" y="31.5" text-anchor="middle" font-family="'Noto Serif JP','Hiragino Mincho ProN',serif" font-size="9.5" font-weight="900" fill="#b23a2a">つ</text>
      <!-- お猪口 -->
      <path d="M32.5 31.5h12c-.4 5-2.8 7.8-6 7.8s-5.6-2.8-6-7.8Z" fill="#e9c88f"/>
      <path d="M34.5 34.6c1.6 1.2 6.4 1.2 8 0" fill="none" stroke="#a97c2f" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="34" y="41.8" width="9" height="2.2" rx="1.1" fill="#faf6ee"/>
    </svg>
    <span class="leading-tight">
      <span
        class="block font-serif text-[19px] font-black tracking-[0.1em] sm:text-[22px] sm:tracking-[0.14em]"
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
