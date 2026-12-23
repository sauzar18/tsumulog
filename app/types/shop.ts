export type ShopStatus = 'open' | 'closed' | 'unknown'

export type ShopVisit = {
  date: string
  url: string | null
}

export type Shop = {
  id: number
  name: string
  areas: string[]
  genres: string[]
  address: string | null
  phone: string | null
  /** 営業時間（投稿キャプション、または店舗ページで確認できた店のみ） */
  hours: string | null
  /** アクセス（投稿キャプションに記載があった店のみ） */
  access: string | null
  tags: string[]
  visits: ShopVisit[]
  nameSource: 'caption' | 'location' | 'hashtag' | 'legacy'
  lastVisit: string | null
  visitCount: number
  /** open: 営業確認済み / closed: 閉店判明（検索結果から除外） / unknown: 未確認 */
  status: ShopStatus
  statusCheckedAt: string | null
  statusNote: string | null
  /** 営業状況の確認に使った情報源URL */
  sourceUrl: string | null
  /** メイン画像（public/images/shops/<id>.webp、4:3統一加工済み） */
  photo: string | null
  /** 他の投稿画像（public/images/shops/<id>-2.webp 等、メイン画像以外） */
  photos: { src: string, date: string | null, url: string | null }[]
  /** 一行キャッチコピー */
  catch: string | null
  /** 紹介コラム（段落の配列） */
  column: string[]
  /** つむけん本人のコメント（推敲済み） */
  comment: string | null
  /** 英語版キャッチコピー */
  catchEn?: string | null
  /** 英語版紹介コラム（段落の配列、原文と同数） */
  columnEn?: string[]
  /** 英語版つむけんの一言 */
  commentEn?: string | null
}

/** トップ一覧用に絞った店舗データ（scripts/seo.mjs が shops.json から生成） */
export type ShopSummary = Pick<Shop,
  | 'id' | 'name' | 'areas' | 'genres' | 'address' | 'tags'
  | 'lastVisit' | 'visitCount' | 'status' | 'photo' | 'catch' | 'catchEn'
> & {
  /** カード表示用の紹介コラム冒頭（日英） */
  excerpt: string
  excerptEn: string
}
