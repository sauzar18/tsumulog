<script setup lang="ts">
/**
 * 記事冒頭の開示表示。
 * - pr: ステマ規制対応として「PR・広告を含む」旨を冒頭に明瞭に表示する
 * - alcohol: 酒類広告の自主基準に沿い、20歳未満への注意表示を出す
 */
defineProps<{ pr?: boolean, alcohol?: boolean }>()
</script>

<template>
  <div class="space-y-2">
    <p v-if="pr" class="inline-flex items-center gap-2 rounded-full border border-shu/50 bg-shu/5 px-3 py-1 text-xs font-bold text-shu-deep">
      <span class="rounded-sm bg-shu px-1.5 py-0.5 text-[11px] font-black tracking-wider text-white">PR</span>
      この記事には広告・アフィリエイトリンクが含まれます
    </p>
    <p v-if="alcohol" class="text-xs leading-relaxed text-ink-faint">
      ※20歳未満の者の飲酒は法律で禁じられています。お酒は20歳になってから。飲酒運転は法律で禁止されています。
    </p>
  </div>
</template>
