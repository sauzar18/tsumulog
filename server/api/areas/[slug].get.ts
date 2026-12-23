import areasData from '~~/data/areas.json'
import articlesData from '~~/data/articles.json'
import type { AreaDetail } from '~/types/area'
import type { Article } from '~/types/article'

/** エリア別ページ用のデータ（店の要約と、そのエリアのコラム記事） */
export default defineEventHandler((event): AreaDetail => {
  const area = areasData.find(a => a.slug === getRouterParam(event, 'slug'))
  if (!area) throw createError({ statusCode: 404, statusMessage: 'Area not found' })
  const shops = shopsInArea(area.name)
  const article = (articlesData as Article[]).find(a => a.shopQuery?.area === area.name)
  return {
    ...summarizeArea(area, shops),
    shops,
    article: article ? { slug: article.slug, title: article.title } : null,
  }
})
