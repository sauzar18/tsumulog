import shopsData from '~~/data/shops.json'
import summariesData from '~~/data/shops-summary.json'
import type { Shop, ShopSummary } from '~/types/shop'

const shops = shopsData as Shop[]
const summaries = summariesData as ShopSummary[]

/**
 * 店舗詳細ページ用のデータ（該当店＋関連店3件の要約）。
 * 静的書き出し時に各ページの _payload.json へ埋め込まれ、
 * 全店データをブラウザに読み込ませないためのもの。
 */
export default defineEventHandler((event) => {
  const shop = shops.find(s => s.id === Number(getRouterParam(event, 'id')))
  if (!shop) throw createError({ statusCode: 404, statusMessage: 'Shop not found' })

  /** 同じエリア・ジャンルの店（閉店を除く） */
  const related = summaries
    .filter(s => s.id !== shop.id && s.status !== 'closed')
    .map(s => ({
      shop: s,
      score:
        s.areas.filter(a => shop.areas.includes(a)).length * 2
        + s.genres.filter(g => shop.genres.includes(g)).length,
    }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score || (b.shop.lastVisit ?? '').localeCompare(a.shop.lastVisit ?? ''))
    .slice(0, 3)
    .map(x => x.shop)

  return { shop, related }
})
