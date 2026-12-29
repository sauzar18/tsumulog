/**
 * 旧ドメインから新ドメインへのリダイレクト。
 *
 * Firebase Hosting の redirects はパスしか見ず、ホスト名条件を指定できない。
 * 本体サイト（tsumulog-main）のデフォルトドメインや www では301ルールを
 * 入れると新ドメイン側でも効いてループするため、旧ホストで開かれたときは
 * head の先頭スクリプトでパス・クエリ文字列・ハッシュをそのまま
 * 引き継いで新ドメインへ移す。
 * シェアURL（例: /?area=...、/shops/1?lang=en）が旧ドメインのまま
 * 貼られていても、内容が欠けずに開けるようにするため。
 * 旧サイト（tsumulog-6b4ea）自体は firebase.json の redirects で
 * 全パス301するので、そちらはこのスクリプトに到達しない。
 */
export const CANONICAL_HOST = 'tsumu-log.jp'

export const LEGACY_HOSTS = [
  'tsumulog-6b4ea.web.app',
  'tsumulog-6b4ea.firebaseapp.com',
  'www.tsumu-log.jp',
  'tsumulog-main.web.app',
  'tsumulog-main.firebaseapp.com',
] as const

export type LocationParts = {
  hostname: string
  pathname: string
  search: string
  hash: string
}

/** 旧ホストなら引き継ぎ先URLを返し、それ以外は null を返す */
export const legacyRedirectUrl = (location: LocationParts): string | null => {
  if (!(LEGACY_HOSTS as readonly string[]).includes(location.hostname)) return null
  return `https://${CANONICAL_HOST}${location.pathname}${location.search}${location.hash}`
}

/** nuxt.config の head 先頭に入れる即時リダイレクト用スクリプト */
export const legacyRedirectScript = `(function () {
  var legacyHosts = ${JSON.stringify(LEGACY_HOSTS)};
  var loc = window.location;
  if (legacyHosts.indexOf(loc.hostname) === -1) return;
  loc.replace('https://${CANONICAL_HOST}' + loc.pathname + loc.search + loc.hash);
})();`
