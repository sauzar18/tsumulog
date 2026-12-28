import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  LEGACY_HOSTS,
  legacyRedirectScript,
  legacyRedirectUrl,
} from '../../app/utils/domain-redirect.ts'

describe('domain redirect (JS)', () => {
  it('redirects every legacy host keeping path, query and hash', () => {
    for (const hostname of LEGACY_HOSTS) {
      assert.equal(
        legacyRedirectUrl({
          hostname,
          pathname: '/shops/1',
          search: '?lang=en',
          hash: '#column',
        }),
        'https://tsumu-log.jp/shops/1?lang=en#column',
      )
    }
  })

  it('keeps area search query strings from shared URLs', () => {
    assert.equal(
      legacyRedirectUrl({
        hostname: 'tsumulog-main.web.app',
        pathname: '/',
        search: '?area=%E6%B8%8B%E8%B0%B7',
        hash: '',
      }),
      'https://tsumu-log.jp/?area=%E6%B8%8B%E8%B0%B7',
    )
  })

  it('does nothing on the canonical host and localhost', () => {
    for (const hostname of ['tsumu-log.jp', 'localhost', '127.0.0.1']) {
      assert.equal(
        legacyRedirectUrl({ hostname, pathname: '/', search: '', hash: '' }),
        null,
      )
    }
  })

  it('embeds every legacy host in the head script', () => {
    for (const hostname of LEGACY_HOSTS) {
      assert.ok(legacyRedirectScript.includes(hostname), hostname)
    }
    assert.ok(legacyRedirectScript.includes('https://tsumu-log.jp'))
  })
})
