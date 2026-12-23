import areasData from '~~/data/areas.json'
import type { Area } from '~/types/area'

/** エリア別ページのあるエリア（店舗数の多い順） */
export const AREAS = areasData as Area[]

/** エリアのリンク先。専用ページがなければトップの絞り込み結果にする */
export function areaPath(name: string): string {
  const area = AREAS.find(a => a.name === name)
  return area ? `/areas/${area.slug}` : `/?area=${encodeURIComponent(name)}`
}
