/**
 * 店舗写真の表示用サムネイル。
 * 原寸は800×600で、カード／写真帯／ギャラリーでは
 * public/images/shops/thumb-320|thumb-560/ の縮小版を使う。
 */
export function shopPhotoThumb(src: string, width: 320 | 560): string {
  return src.replace('/images/shops/', `/images/shops/thumb-${width}/`)
}

export function shopPhotoSrcset(src: string): string {
  return `${shopPhotoThumb(src, 320)} 320w, ${shopPhotoThumb(src, 560)} 560w, ${src} 800w`
}
