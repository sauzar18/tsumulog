/** サイトの基準URL。独自ドメインに移行したらここだけ差し替える（scripts/seo.mjs も同じ値を参照）。 */
export const SITE_URL = 'https://tsumulog-6b4ea.web.app'
export const SITE_NAME = 'つむログ'
export const SITE_TITLE = 'つむログ | うまい店を、歩いて集めた記録'
export const SITE_DESCRIPTION
  = 'Instagram「つむログ」で実際に訪れた飲食店408店を、写真と紹介コラムで綴るグルメ記録。エリア・ジャンル・店名で検索でき、閉店が判明した店は検索結果から除外します。'

/** サイト共通OGP画像（1200×630）。詳細ページは店の写真を優先し、写真がない店はこれにフォールバックする。 */
export const SITE_OG_IMAGE = `${SITE_URL}/og-image.png`

/** 英語表示時のサイト名・タイトル・説明（URLは共通、クライアント側で切り替える） */
export const SITE_NAME_EN = 'Tsumulog'
export const SITE_TITLE_EN = 'Tsumulog | Great places, gathered on foot'
export const SITE_DESCRIPTION_EN
  = 'A gourmet log of 408 restaurants and bars actually visited for the Instagram account Tsumulog, told through photos and short columns. Search by area, genre or name; places known to have closed are excluded from results.'
