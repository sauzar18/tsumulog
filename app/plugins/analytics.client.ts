/**
 * Google Analytics（Firebaseプロジェクト tsumulog-6b4ea の measurementId）。
 * クライアント側のみで初期化し、localhost / プライベートIP / 自動操作環境では計測しない。
 */
export default defineNuxtPlugin(() => {
  const measurementId = 'G-EG6QJQCGF2'
  const host = window.location.hostname
  const isLocal =
    host === 'localhost'
    || host === '127.0.0.1'
    || host === '::1'
    || host.endsWith('.local')
    || /^192\.168\./.test(host)
    || /^10\./.test(host)
    || /^172\.(1[6-9]|2\d|3[01])\./.test(host)
  if (isLocal || navigator.webdriver) return

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
  document.head.appendChild(script)

  const w = window as unknown as { dataLayer: unknown[], gtag: (...args: unknown[]) => void }
  w.dataLayer = w.dataLayer || []
  w.gtag = function gtag(...args: unknown[]) {
    w.dataLayer.push(args)
  }
  w.gtag('js', new Date())
  w.gtag('config', measurementId)
})
