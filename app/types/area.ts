import type { ShopSummary } from '~/types/shop'

/** エリア別ページの定義（data/areas.json）。slug は公開URLになるため変更しない */
export type Area = {
  slug: string
  name: string
}

/** エリア一覧ページ用 */
export type AreaSummary = Area & {
  count: number
  /** 店舗数の多い順のジャンル */
  genres: [string, number][]
  photo: string | null
}

/** エリア別ページ用 */
export type AreaDetail = AreaSummary & {
  shops: ShopSummary[]
  article: { slug: string, title: string } | null
}
