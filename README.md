# つむログ

Instagram「[@tsumu_log](https://www.instagram.com/tsumu_log/)」で訪れた飲食店を、
**閉店していない店**から検索できるサイトです。

- 店名・エリア・料理名のキーワード検索
- エリア / ジャンル絞り込み
- 閉店が判明した店は検索結果から除外（「閉店も含める」で表示可）
- 営業確認済みの店だけに絞ることも可能

## 技術構成

- Nuxt 4 / Vue 3（`<script setup>`）/ TypeScript
- Tailwind CSS 4
- pnpm
- 静的書き出し（`nuxt generate`）→ Firebase Hosting 想定（`firebase.json` 同梱）

## 開発

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm generate   # .output/public に静的書き出し
```

デプロイ（Firebase Hosting の場合）:

```bash
pnpm generate
firebase deploy --only hosting
```

※ Firebase プロジェクトの紐付け（`.firebaserc`）は未設定です。デプロイ先に合わせて `firebase use --add` してください。

## データについて

店舗データは `data/shops.json` です（434店）。

- 元データ: Instagram 投稿679件（2014-07-07〜2026-12-03、全件取得）から、
  位置情報タグ・キャプション・ハッシュタグをもとに店名／エリア／ジャンルを抽出・名寄せ。
  店名が特定できなかった投稿（私的な投稿など）は除外しています。
- 旧サイト（2020年版）の掲載4店も取り込み済みです。
- 店名・エリア・ジャンルは投稿内容からの推定を含むため、正確でない場合があります。

### 閉店チェックの運用

各店に `status` フィールドがあります。

| status | 意味 | 検索結果 |
| --- | --- | --- |
| `open` | 営業確認済み（`statusCheckedAt` / `statusNote` に根拠を記録） | 表示 |
| `unknown` | 未確認 | 表示（「営業未確認」バッジ） |
| `closed` | 閉店判明 | **除外**（「閉店も含める」選択時のみ表示） |

閉店・移転が分かったら `data/shops.json` の該当店の `status` を更新してください。
移転の場合は `address` と `statusNote` も合わせて更新します。

2026-12-11 時点で営業確認済みなのは旧掲載4店（渋DRA / 恵比寿 夜ノ森 /
酒呑気まるこ（2023年に鶯谷町へ移転）/ まん福亭）のみで、残りは未確認です。
全店の閉店確認は今後の課題です（食べログ等のWeb検索、店舗Instagramの存続確認など）。

### 2026-12-11 全店調査・写真・記事化

- 全434店の営業状況をWeb調査し、**open 342店 / closed 28店 / unknown 64店** に更新しました。
  調査根拠（確認日・情報源URL・判定メモ）は `data/status-check-20261211.json` に保存しています。
  unknown 64店は、店名が料理名・地名のみで特定できない店や、直近の営業証拠が取れなかった店です。
- 店名修正154件、移転に伴う住所更新6件を反映しました。
- 各店の紹介文（`article`）を投稿キャプションをもとに生成し、店ごとの詳細ページ
  （`/shops/<id>`、写真・紹介文・Instagram投稿リンク・地図リンク）を追加しました。
- 投稿写真は `public/images/shops/<id>.webp`（最大幅800px、431店分・約29MB）を参照します。
  GitHubコネクタではバイナリをpushできないため、画像はZIPで別途納品し、
  解凍して `public/images/shops/` に配置してください。配置前は写真なしで表示されます
  （旧掲載3店は投稿写真が無いため `photo: null`）。
