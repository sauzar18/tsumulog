import articlesData from '~~/data/articles.json'
import summariesData from '~~/data/shops-summary.json'
import type { Article } from '~/types/article'
import type { ShopSummary } from '~/types/shop'

/** エリア別まとめ：閉店を除き、訪問回数→最終訪問日の順に自動生成 */
export default defineEventHandler((event): ShopSummary[] => {
  const slug = getRouterParam(event, 'slug')
  const article = (articlesData as Article[]).find(a => a.slug === slug)
  if (!article) throw createError({ statusCode: 404, statusMessage: 'Article not found' })
  const q = article.shopQuery
  if (!q) return []
  return (summariesData as ShopSummary[])
    .filter(s => s.areas.includes(q.area) && s.status !== 'closed')
    .sort((a, b) => b.visitCount - a.visitCount || (b.lastVisit ?? '').localeCompare(a.lastVisit ?? ''))
    .slice(0, q.limit)
})
