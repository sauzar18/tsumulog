import { UI, type Locale } from '~/utils/i18n'

const STORAGE_KEY = 'tsumulog-locale'
let initialized = false

/**
 * 言語切替（ドパゲーと同じ方式）。
 * URLは変えず、localStorageに保持。初回はブラウザ言語で判定し、
 * ?lang=en / ?lang=ja があればそれを優先する。
 * 静的書き出しのため初期表示は日本語で、マウント後に切り替える。
 */
export function useLocale() {
  const locale = useState<Locale>('locale', () => 'ja')

  function setLocale(next: Locale) {
    locale.value = next
    if (import.meta.client) {
      try { localStorage.setItem(STORAGE_KEY, next) }
      catch { /* localStorage不可の環境では保持しない */ }
      document.documentElement.lang = next
    }
  }

  onMounted(() => {
    if (initialized) return
    initialized = true
    // 書き出し済みページではマウント時点でルーターがクエリを外しているため、最初に開いたURLから読む
    const openedUrl = performance.getEntriesByType('navigation')[0]?.name ?? window.location.href
    const param = new URL(openedUrl).searchParams.get('lang')
    if (param === 'en' || param === 'ja') {
      setLocale(param)
      return
    }
    let saved: string | null = null
    try { saved = localStorage.getItem(STORAGE_KEY) }
    catch { /* noop */ }
    if (saved === 'en' || saved === 'ja') setLocale(saved)
    else if (!navigator.language.toLowerCase().startsWith('ja')) setLocale('en')
  })

  const t = computed(() => UI[locale.value])
  const isEn = computed(() => locale.value === 'en')

  return { locale, t, isEn, setLocale }
}
