# つむログ

Instagram「[@tsumu_log](https://www.instagram.com/tsumu_log/)」で実際に訪れた飲食店を、
写真と紹介コラムで綴るグルメ紹介サイトです。

- 店名・エリア・料理名のキーワード検索
- エリア / ジャンル絞り込み（チップでも切り替え可能）
- 閉店が判明した店は検索結果から除外（「閉店も含める」で表示可）
- 営業確認済みの店だけに絞ることも可能
- 店ごとの記事ページ（紹介コラム・本人のコメント・店舗情報・関連店）
- 日英切替（ヘッダーのJA/EN、localStorage保持、初回はブラウザ言語、`?lang=en` でも可）。UI・紹介コラム・キャッチ・一言・エリア／ジャンル名を英語表示（店名・住所は原文のまま）

## 技術構成

- Nuxt 4 / Vue 3（`<script setup>`）/ TypeScript
- Tailwind CSS 4
- pnpm
- 静的書き出し（`nuxt generate`）→ Firebase Hosting
- Google Analytics（measurementId `G-EG6QJQCGF2`、localhostでは計測しません）

## 開発

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm generate   # .output/public に静的書き出し
```

## デプロイ

Firebase プロジェクト `tsumulog-6b4ea`（`.firebaserc` に設定済み）へデプロイします。
事前に写真ZIPの配置（下記）が必要です。firebase-tools は devDependencies に
入っているので、グローバルインストールは不要です。

```bash
pnpm install
pnpm exec firebase login   # 初回のみ
pnpm deploy                # SEOファイル生成 → nuxt generate → firebase deploy --only hosting:main（本体 tsumulog-main）
pnpm deploy:legacy         # 旧サイト tsumulog-6b4ea へ全パス301のみデプロイ（移行完了後のみ）
```

### 自動デプロイ

`master` に push（PRのマージを含む）すると、GitHub Actions（`.github/workflows/deploy.yml`）が
ビルドして本番へデプロイします。写真はマージ前にPRへ入れてください。
Actions タブの「Run workflow」から手動でも実行できます。

リポジトリの Secrets に `FIREBASE_SERVICE_ACCOUNT`（サービスアカウント鍵のJSON全文）が必要です。
サービスアカウントのロールは「Firebase Hosting 管理者」と「API キー閲覧者」です。

公開URL: https://tsumu-log.jp/（旧 https://tsumulog-6b4ea.web.app/ は全パス301）

## データについて

店舗データは `data/shops.json` です。

- 元データ: Instagram 投稿679件（2014-07-07〜2026-12-03、全件取得）から、
  位置情報タグ・キャプション・ハッシュタグをもとに店名／エリア／ジャンルを抽出・名寄せ。
  店名が特定できなかった投稿（私的な投稿など）は除外しています。
- 旧サイト（2020年版）の掲載4店も取り込み済みです。
- 店名・エリア・ジャンルは投稿内容からの推定を含むため、正確でない場合があります。
- 各店に `catch`（一行キャッチコピー）、`column`（紹介コラム）、
  `comment`（本人のコメントを推敲したもの）を持ちます。事実は投稿キャプションと
  閉店調査で確認できた範囲のみで書いています。
- 英語版は `catchEn` / `columnEn`（段落数は原文と同数）/ `commentEn` に持ちます。
  新規店を追加するときは英語版も一緒に入れてください（無い場合は日本語にフォールバック）。
  エリア／ジャンルの英語ラベルは `app/utils/i18n.ts` の `AREA_EN` / `GENRE_EN` です。

### 閉店チェックの運用

各店に `status` フィールドがあります。

| status | 意味 | 検索結果 |
| --- | --- | --- |
| `open` | 営業確認済み（`statusCheckedAt` / `statusNote` / `sourceUrl` に根拠を記録） | 表示 |
| `unknown` | 未確認 | 表示（「営業未確認」バッジ） |
| `closed` | 閉店判明 | **除外**（「閉店も含める」選択時のみ表示） |

閉店・移転が分かったら `data/shops.json` の該当店の `status` を更新してください。
移転の場合は `address` と `statusNote` も合わせて更新します。

2026-12-11 に全434店の営業状況をWeb調査し、
**open 342店 / closed 28店 / unknown 64店** に更新しました。
調査根拠（確認日・情報源URL・判定メモ）は `data/status-check-20261211.json` に保存しています。
unknown 64店は、店名が料理名・地名のみで特定できない店や、
直近の営業証拠が取れなかった店です。店名修正154件、移転に伴う住所更新6件も反映済みです。

### 住所と営業時間

2026-12-23 に、閉店を除く店で空欄だった住所と営業時間をWeb調査し、住所307店・営業時間263店を補完しました。
店ごとの情報源URL・メモ・反映しなかった理由は `data/info-check-20261223.json` に保存しています。
支店を特定できない店、情報が古い店や情報源どうしで食い違う店、閉店の疑いがある店は空欄のままです。

### エリア別ページ

`data/areas.json` に載せたエリアは `/areas/<slug>` のページになります
（目安は閉店を除いて5店以上）。店舗リスト・件数は `shops.json` から自動生成されます。
追加するときは `slug`（英字小文字）と `name` を1行足してください。
`slug` は公開URLなので、公開後は変更しないでください。

### 写真について

メイン画像は `public/images/shops/<id>.webp`、他の投稿画像は
`public/images/shops/<id>-2.webp` 等（`data/shops.json` の `photos`）を参照します。
詳細ページの「つむけんの一言」の下にギャラリーとして表示されます。
全434店分を **4:3（800×600）・中央やや上寄せクロップ・ホワイトバランスと
コントラスト・彩度を統一**して加工済みです（投稿写真が無い旧掲載3店は
統一デザインのプレースホルダー画像）。

GitHubコネクタではバイナリをpushできないため、画像はZIPで別途納品します。
解凍して `public/images/shops/` に配置してからデプロイしてください。

カード・写真帯・ギャラリーでは原寸800×600ではなく、
`public/images/shops/thumb-320/` と `thumb-560/` の縮小版を `srcset` で使います。
新規店の写真を追加したら `python3 scripts/thumbnails.py`（要 Pillow）で
サムネイルを生成し、原寸とあわせて配置してください。

## SEO / LLM対策

`pnpm generate`（と `pnpm deploy`）の前段で `scripts/seo.mjs` が
`data/shops.json` から以下を `public/` に生成します。

- `sitemap.xml`（トップ・コラム・エリア別・全店の詳細ページ）
- `robots.txt`（主要AIクローラーを明示的に許可）
- `llms.txt` / `llms-full.txt`（サイト概要と全店要約）
- `.well-known/ard.json`（`entries` にトップ・サイトマップ・llms等のリソース一覧）
- `data/shops-summary.json`（トップ一覧用の軽量データ。`shops.json` から生成）

各ページには canonical / OGP / Twitter Card、JSON-LD
（トップ: WebSite・ItemList、詳細: Restaurant・BreadcrumbList）が入ります。
基準URLは `app/utils/site.ts` の `SITE_URL` で一元管理しています
（変更時は `scripts/seo.mjs` の同名定数も同じ値に差し替え）。
