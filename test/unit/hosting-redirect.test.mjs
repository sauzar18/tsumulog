import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it } from 'node:test'

const readJson = name =>
  JSON.parse(readFileSync(join(process.cwd(), name), 'utf8'))

const hosting = readJson('firebase.json').hosting
const byTarget = target => hosting.find(site => site.target === target)

describe('hosting 301 redirect (legacy site)', () => {
  it('main site serves the app and has no self redirect loop', () => {
    const main = byTarget('main')
    assert.equal(main?.public, '.output/public')
    assert.equal(main?.redirects, undefined)
  })

  it('legacy site 301-redirects every path to tsumu-log.jp', () => {
    const legacy = byTarget('legacy')
    assert.equal(legacy?.public, 'redirect-hosting')
    assert.deepEqual(legacy?.redirects, [
      { source: '/', destination: 'https://tsumu-log.jp/', type: 301 },
      {
        source: '/:path*',
        destination: 'https://tsumu-log.jp/:path',
        type: 301,
      },
    ])
  })

  it('deploy targets map main to the new site and legacy to the old site', () => {
    const targets = readJson('.firebaserc').targets['tsumulog-6b4ea'].hosting
    assert.deepEqual(targets.main, ['tsumulog-main'])
    assert.deepEqual(targets.legacy, ['tsumulog-6b4ea'])
  })

  it('normal deploy only targets main so legacy is never overwritten by accident', () => {
    const scripts = readJson('package.json').scripts
    assert.ok(scripts.deploy.includes('--only hosting:main'))
    assert.ok(scripts['deploy:legacy'].includes('--only hosting:legacy'))
  })
})
