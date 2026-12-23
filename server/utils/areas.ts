import summariesData from '~~/data/shops-summary.json'
import type { Area, AreaSummary } from '~/types/area'
import type { ShopSummary } from '~/types/shop'

/** エリアの店（閉店を除き、訪問回数→最終訪問日の順） */
export function shopsInArea(name: string): ShopSummary[] {
  return (summariesData as ShopSummary[])
    .filter(s => s.areas.includes(name) && s.status !== 'closed')
    .sort((a, b) => b.visitCount - a.visitCount || (b.lastVisit ?? '').localeCompare(a.lastVisit ?? ''))
}

export function summarizeArea(area: Area, shops: ShopSummary[]): AreaSummary {
  const genres = new Map<string, number>()
  for (const g of shops.flatMap(s => s.genres)) genres.set(g, (genres.get(g) ?? 0) + 1)
  return {
    ...area,
    count: shops.length,
    genres: [...genres].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ja')),
    photo: shops.find(s => s.photo)?.photo ?? null,
  }
}
