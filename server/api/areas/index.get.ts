import areasData from '~~/data/areas.json'
import type { AreaSummary } from '~/types/area'

/** エリア一覧ページ用のデータ（複数エリアに載る店があるため、写真は重複しないように選ぶ） */
export default defineEventHandler((): AreaSummary[] => {
  const used = new Set<string>()
  return areasData.map((area) => {
    const shops = shopsInArea(area.name)
    const summary = summarizeArea(area, shops)
    const photo = shops.find(s => s.photo && !used.has(s.photo))?.photo ?? summary.photo
    if (photo) used.add(photo)
    return { ...summary, photo }
  })
})
