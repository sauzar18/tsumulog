<template>
  <footer class="mt-20 bg-ink text-paper/80">
    <div class="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <div class="flex flex-wrap items-start justify-between gap-8">
        <div>
          <SiteLogo tone="paper" />
          <p class="mt-4 max-w-md text-sm leading-relaxed">
            うまい店を、歩いて集めた記録。Instagram「@tsumu_log」で実際に訪れた飲食店を、写真と紹介コラムで綴っています。
          </p>
        </div>
        <div class="text-sm leading-loose">
          <p>
            <NuxtLink to="/" class="underline-offset-4 hover:text-paper hover:underline">
              お店を探す
            </NuxtLink>
          </p>
          <p>
            <a href="https://www.instagram.com/tsumu_log/" target="_blank" rel="noopener noreferrer" class="underline-offset-4 hover:text-paper hover:underline">
              Instagram @tsumu_log
            </a>
          </p>
          <p>
            <a href="https://dopa-game.web.app/" target="_blank" rel="noopener noreferrer" class="underline-offset-4 hover:text-paper hover:underline">
              飲み会パーティーゲーム ドパゲー
            </a>
          </p>
          <p>
            <a href="https://docs.google.com/forms/d/e/1FAIpQLSdo9daMSgcHSzdGsB9QbQKcM-cNB5uEX5FIV_ULxiFKIMF3xQ/viewform" target="_blank" rel="noopener noreferrer" class="underline-offset-4 hover:text-paper hover:underline">
              お問い合わせ
            </a>
          </p>
        </div>
      </div>
      <div class="mt-10 space-y-1 border-t border-paper/15 pt-6 text-xs leading-relaxed text-paper/50">
        <p>店舗データはInstagram投稿（2014〜2026年）から抽出しています。店名・エリア・ジャンルは投稿内容からの推定を含むため、正確でない場合があります。</p>
        <p>営業状況は確認できた店のみ「営業確認済み」と表示しています。営業時間・定休日は変わることがあるため、来店前に店舗へご確認ください。</p>
      </div>
    </div>
  </footer>
</template>
