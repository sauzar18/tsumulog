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
  tags: string[]
  visits: ShopVisit[]
  nameSource: 'caption' | 'location' | 'hashtag' | 'legacy'
  lastVisit: string | null
  visitCount: number
  /** open: 営業確認済み / closed: 閉店判明（検索結果から除外） / unknown: 未確認 */
  status: ShopStatus
  statusCheckedAt: string | null
  statusNote: string | null
}
