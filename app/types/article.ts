/** セクション写真（public/images/articles/ 配下）。未配置でも表示が壊れないよう任意 */
export type ArticleSectionImage = { src: string, alt: string, caption?: string }

/** 家飲み・お取り寄せ／エリア別まとめ記事（data/articles.json） */
export type ArticleSection = {
  heading: string
  paragraphs: string[]
  list?: string[]
  /** セクション写真。1枚はオブジェクト、複数枚は配列で指定する */
  image?: ArticleSectionImage | ArticleSectionImage[] | null
  /** サイト内記事への導線リンク */
  link?: { label: string, url: string }
}

/**
 * アフィリエイトリンクの設置枠。
 * url が null の間は「提携準備中」として表示し、リンクにはしない。
 * 提携後に ASP の発行リンクを url に入れると、そのままボタンになる。
 */
export type AffiliateSlot = {
  label: string
  program: string
  asp: string
  note: string
  url: string | null
  /** ASP のインプレッション計測ピクセル（1x1画像）。url 設定時に表示する */
  pixelUrl?: string | null
}

export type Article = {
  slug: string
  category: string
  title: string
  description: string
  publishedAt: string
  updatedAt: string
  /** 酒類を扱う記事か（20歳未満への注意表示を出す） */
  alcohol: boolean
  /** アフィリエイトリンクを含む記事か（冒頭にPR表記を出す） */
  pr: boolean
  /** 記事イメージ画像（public/images/articles/ 配下）。未配置でも表示が壊れないよう任意 */
  image?: { src: string, alt: string } | null
  sections: ArticleSection[]
  affiliateSlots: AffiliateSlot[]
  sources: { label: string, url: string }[]
  /** エリア別まとめ：shops.json から自動で店リストを生成する条件 */
  shopQuery: { area: string, limit: number } | null
}
