<script setup lang="ts">
const { t } = useLocale()
</script>

<template>
  <footer class="mt-20 bg-ink text-paper/80">
    <div class="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <div class="flex flex-wrap items-start justify-between gap-8">
        <div>
          <SiteLogo tone="paper" />
          <p class="mt-4 max-w-md text-sm leading-relaxed">
            {{ t.footerLead }}
          </p>
        </div>
        <div class="text-sm leading-loose">
          <p>
            <NuxtLink to="/" class="underline-offset-4 hover:text-paper hover:underline">
              {{ t.findShops }}
            </NuxtLink>
          </p>
          <p>
            <NuxtLink to="/areas" class="underline-offset-4 hover:text-paper hover:underline">
              {{ t.areasTitle }}
            </NuxtLink>
          </p>
          <p>
            <NuxtLink to="/ie-nomi" class="underline-offset-4 hover:text-paper hover:underline">
              {{ t.ieNomi }}
            </NuxtLink>
          </p>
          <p>
            <a href="https://www.instagram.com/tsumu_log/" target="_blank" rel="noopener noreferrer" class="underline-offset-4 hover:text-paper hover:underline">
              Instagram @tsumu_log
            </a>
          </p>
          <p>
            <a href="https://dopa-game.web.app/" target="_blank" rel="noopener noreferrer" class="underline-offset-4 hover:text-paper hover:underline">
              {{ t.footerDopa }}
            </a>
          </p>
          <p>
            <a href="https://docs.google.com/forms/d/e/1FAIpQLSdo9daMSgcHSzdGsB9QbQKcM-cNB5uEX5FIV_ULxiFKIMF3xQ/viewform" target="_blank" rel="noopener noreferrer" class="underline-offset-4 hover:text-paper hover:underline">
              {{ t.footerContact }}
            </a>
          </p>
        </div>
      </div>
      <div class="mt-10 space-y-1 border-t border-paper/15 pt-6 text-xs leading-relaxed text-paper/65">
        <p>{{ t.footerNote1 }}</p>
        <p>{{ t.footerNote2 }}</p>
      </div>
    </div>
  </footer>
</template>
