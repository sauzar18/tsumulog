/**
 * SEO / LLM対策ファイルの生成（pnpm generate / pnpm deploy の前段で実行）。
 * data/shops.json から sitemap.xml / robots.txt / llms.txt / llms-full.txt /
 * .well-known/ard.json を public/ に書き出し、トップ一覧用の軽量データ
 * data/shops-summary.json も生成する（全店コラム入りJSONをトップで読まないため）。
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const SITE_URL = 'https://tsumulog-6b4ea.web.app' // app/utils/site.ts と同じ値
const shops = JSON.parse(readFileSync(join(root, 'data/shops.json'), 'utf8'))
const articles = JSON.parse(readFileSync(join(root, 'data/articles.json'), 'utf8'))
const areaPages = JSON.parse(readFileSync(join(root, 'data/areas.json'), 'utf8'))
const today = new Date().toISOString().slice(0, 10)
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const countBy = (lists) => {
  const map = new Map()
  for (const list of lists) for (const v of list) map.set(v, (map.get(v) ?? 0) + 1)
  return [...map.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ja'))
}
/** 専用ページがあるエリアはそのURL、なければトップの絞り込み（app/utils/areas.ts と同じ規則） */
const areaPath = (name) => {
  const page = areaPages.find(a => a.name === name)
  return page ? `/areas/${page.slug}` : `/?area=${encodeURIComponent(name)}`
}
const areas = countBy(shops.map(s => s.areas))
const genres = countBy(shops.map(s => s.genres))
const open = shops.filter(s => s.status === 'open').length
const closed = shops.filter(s => s.status === 'closed').length


// --- data/shops-summary.json（トップ一覧用） ---
// カード表示と検索に必要な項目だけに絞り、紹介コラムは冒頭だけ持たせる。
const summary = shops.map(s => ({
  id: s.id,
  name: s.name,
  areas: s.areas,
  genres: s.genres,
  address: s.address,
  tags: s.tags,
  lastVisit: s.lastVisit,
  visitCount: s.visitCount,
  status: s.status,
  photo: s.photo,
  catch: s.catch,
  catchEn: s.catchEn ?? null,
  excerpt: (s.column?.[0] ?? '').slice(0, 180),
  excerptEn: (s.columnEn?.[0] ?? s.column?.[0] ?? '').slice(0, 360),
}))
writeFileSync(join(root, 'data/shops-summary.json'), JSON.stringify(summary) + '\n')

// --- sitemap.xml ---
const urls = [
  { loc: `${SITE_URL}/`, priority: '1.0', changefreq: 'weekly' },
  { loc: `${SITE_URL}/ie-nomi`, priority: '0.9', changefreq: 'weekly' },
  ...articles.map(a => ({
    loc: `${SITE_URL}/ie-nomi/${a.slug}`,
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: a.updatedAt ?? today,
  })),
  { loc: `${SITE_URL}/areas`, priority: '0.8', changefreq: 'weekly' },
  ...areaPages.map(a => ({
    loc: `${SITE_URL}/areas/${a.slug}`,
    priority: '0.8',
    changefreq: 'weekly',
    lastmod: shops.filter(s => s.areas.includes(a.name)).map(s => s.lastVisit ?? '').sort().at(-1) || today,
  })),
  ...shops.map(s => ({
    loc: `${SITE_URL}/shops/${s.id}`,
    priority: s.status === 'closed' ? '0.3' : '0.8',
    changefreq: 'monthly',
    lastmod: s.lastVisit ?? today,
  })),
]
writeFileSync(join(root, 'public/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod ?? today}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`)

// --- robots.txt（主要AIクローラーは明示的に許可） ---
const aiBots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-Web', 'anthropic-ai',
  'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Bytespider', 'meta-externalagent']
writeFileSync(join(root, 'public/robots.txt'), `# つむログ robots.txt
User-agent: *
Allow: /

# AI検索・LLMクローラー（引用・要約での利用を許可）
${aiBots.map(b => `User-agent: ${b}\nAllow: /`).join('\n\n')}

Sitemap: ${SITE_URL}/sitemap.xml
`)

// --- llms.txt ---
writeFileSync(join(root, 'public/llms.txt'), `# つむログ

> Instagram「@tsumu_log」で実際に訪れた飲食店${shops.length}店を、写真と紹介コラムで綴るグルメ記録サイト。エリア・ジャンル・店名で検索でき、閉店が判明した店（${closed}店）は検索結果から除外している。営業確認済みは${open}店。記録期間は2014年〜2026年。

## English

- The site UI, shop columns, catchphrases and comments are also available in English. Switch with the JA/EN toggle in the header, or append \`?lang=en\` to any URL (e.g. ${SITE_URL}/?lang=en). Shop names remain in Japanese.

## 主要ページ

- [トップ（お店検索）](${SITE_URL}/): エリア・ジャンル・キーワードで店を探せる
- [エリア別一覧](${SITE_URL}/areas): 掲載店の多い${areaPages.length}エリアの店をまとめたページ
- [コラム](${SITE_URL}/ie-nomi): エリア別はしご酒まとめ・日本酒定期便・家飲み・お取り寄せの選び方ガイド（PR表記あり）
${articles.map(a => `- [${a.title}](${SITE_URL}/ie-nomi/${a.slug}): ${a.description}`).join('\n')}
- [全店一覧（LLM向け要約）](${SITE_URL}/llms-full.txt): 全${shops.length}店の店名・エリア・ジャンル・キャッチコピー・詳細URL
- [Instagram @tsumu_log](https://www.instagram.com/tsumu_log/): 投稿元アカウント

## エリア別（件数順）

${areas.filter(([, n]) => n >= 2).map(([a, n]) => `- [${a}（${n}店）](${SITE_URL}${areaPath(a)})`).join('\n')}

## ジャンル別（件数順）

${genres.filter(([, n]) => n >= 2).map(([g, n]) => `- [${g}（${n}店）](${SITE_URL}/?genre=${encodeURIComponent(g)})`).join('\n')}

## 店詳細ページ

各店の紹介コラム・写真・店舗情報は ${SITE_URL}/shops/<id> 形式（idは1〜${Math.max(...shops.map(s => s.id))}）。全店分は llms-full.txt と sitemap.xml に列挙している。

## 注意

- 店名・エリア・ジャンルはInstagram投稿からの抽出・推定を含む
- 営業状況は確認できた店のみ「営業確認済み」と表示。営業時間・定休日は来店前に店舗へ確認が必要
- 閉店が判明した店のページは記録として残し、閉店である旨を明記している
`)

// --- llms-full.txt ---
const statusJa = { open: '営業確認済み', closed: '閉店', unknown: '営業未確認' }
writeFileSync(join(root, 'public/llms-full.txt'), `# つむログ 全店一覧

Instagram「@tsumu_log」で実際に訪れた飲食店${shops.length}店の要約一覧。各店の詳細（紹介コラム・写真・店舗情報）は詳細URLを参照。

${shops.map(s => [
  `## ${s.name}`,
  `- エリア: ${s.areas.join('・') || 'その他'} / ジャンル: ${s.genres.join('・') || '-'}`,
  s.catch ? `- キャッチ: ${s.catch}` : null,
  `- 営業状況: ${statusJa[s.status]}${s.lastVisit ? ` / 最終訪問: ${s.lastVisit}` : ''}${s.visitCount > 1 ? ` / 訪問${s.visitCount}回` : ''}`,
  s.address ? `- 住所: ${s.address}` : null,
  `- 詳細: ${SITE_URL}/shops/${s.id}`,
].filter(Boolean).join('\n')).join('\n\n')}
`)

// --- .well-known/ard.json ---
// ARDマニフェスト形式（ドパゲー側と同じく entries 配列が必須）。
// identifier / displayName / type / url / representativeQueries を持たせる。
mkdirSync(join(root, 'public/.well-known'), { recursive: true })
writeFileSync(join(root, 'public/.well-known/ard.json'), JSON.stringify({
  entries: [
    {
      identifier: 'urn:air:tsumulog-6b4ea.web.app:site:tsumulog',
      displayName: 'つむログ',
      type: 'text/html',
      url: `${SITE_URL}/`,
      representativeQueries: [
        '実際に訪れた飲食店の写真と紹介コラムを探している',
        '閉店していない店だけをエリアやジャンルで検索したい',
        '中目黒や恵比寿でおすすめの居酒屋を教えて',
        'restaurant log with photos and columns, searchable by area and genre',
      ],
    },
    {
      identifier: 'urn:air:tsumulog-6b4ea.web.app:resource:llms-full',
      displayName: 'つむログ 全店一覧',
      type: 'text/plain',
      url: `${SITE_URL}/llms-full.txt`,
      representativeQueries: ['つむログに掲載されている全店の一覧がほしい'],
    },
    {
      identifier: 'urn:air:tsumulog-6b4ea.web.app:resource:sitemap',
      displayName: 'つむログ サイトマップ',
      type: 'application/xml',
      url: `${SITE_URL}/sitemap.xml`,
      representativeQueries: ['つむログの全ページURL一覧がほしい'],
    },
    ...articles.map(a => ({
      identifier: `urn:air:tsumulog-6b4ea.web.app:article:${a.slug}`,
      displayName: a.title,
      type: 'text/html',
      url: `${SITE_URL}/ie-nomi/${a.slug}`,
      representativeQueries: [a.title, a.description],
    })),
    ...areaPages.map(a => ({
      identifier: `urn:air:tsumulog-6b4ea.web.app:area:${a.slug}`,
      displayName: `${a.name}で実際に訪れた店`,
      type: 'text/html',
      url: `${SITE_URL}/areas/${a.slug}`,
      representativeQueries: [`${a.name}で実際に訪れた飲食店の一覧が見たい`],
    })),
    ...shops.map(s => ({
      identifier: `urn:air:tsumulog-6b4ea.web.app:shop:${s.id}`,
      displayName: s.name,
      type: 'text/html',
      url: `${SITE_URL}/shops/${s.id}`,
      representativeQueries: [
        `${s.areas[0] ?? ''}の${s.genres[0] ?? '飲食店'}「${s.name}」の紹介が見たい`,
        ...(s.catch ? [s.catch] : []),
      ],
    })),
  ],
}, null, 1) + '\n')

console.log(`seo: sitemap ${urls.length} urls, areas ${areas.length}, genres ${genres.length}, shops ${shops.length}`)
