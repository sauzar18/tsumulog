<script setup lang="ts">
import type { AffiliateSlot } from '~/types/article'

/**
 * アフィリエイトリンク枠。
 * url が入れば PR バッジ付きボタン（rel="nofollow sponsored"）、
 * null の間はリンクにせず「提携準備中」と表示する。
 */
defineProps<{ slot: AffiliateSlot }>()
</script>

<template>
  <div class="relative rounded-2xl border border-line bg-card p-4 sm:p-5">
    <p class="flex flex-wrap items-center gap-2 font-serif text-base font-bold">
      {{ slot.label }}
      <span class="rounded-sm bg-shu px-1.5 py-0.5 text-[11px] font-black tracking-wider text-white">PR</span>
    </p>
    <a
      v-if="slot.url"
      :href="slot.url"
      target="_blank"
      rel="nofollow sponsored noopener noreferrer"
      class="mt-3 inline-flex min-h-11 items-center rounded-full bg-shu px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-shu-deep"
    >
      公式サイトで詳細を見る →
    </a>
    <img
      v-if="slot.url && slot.pixelUrl"
      :src="slot.pixelUrl"
      alt=""
      width="1"
      height="1"
      class="absolute h-px w-px opacity-0"
      aria-hidden="true"
    >
    <p v-else class="mt-2 text-sm text-ink-faint">
      リンクは提携準備中です。公式サイトで最新情報をご確認ください。
    </p>
  </div>
</template>
