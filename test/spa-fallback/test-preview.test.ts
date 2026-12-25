import fs from 'node:fs'
import path from 'node:path'
import { autoRetry, expect, expectLog, fetchHtml, getServerUrl, page, run, test } from '@brillout/test-e2e'

const outDirClient = path.join(import.meta.dirname, 'dist/client')

run('pnpm run preview')

test('fallback generated only for pages that can be rendered only on the client-side', () => {
  const htmlFiles = fs
    .readdirSync(outDirClient, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.html'))
    .map((file) => file.replaceAll('\\', '/'))
    .sort()
  expect(htmlFiles).to.deep.equal(['404.html', 'index.html', 'product/1/index.html', 'product/__spa-fallback.html'])
  for (const page of ['ssr', 'title-from-data']) {
    expectLog(`Cannot pre-render page /pages/${page}/@id`, { filter: (log) => log.logSource === 'stderr' })
  }
  expectLog('/title-from-data/__spa-fallback.html', { filter: (log) => log.logSource === 'stderr' })
})

test('fallback renders the URL', async () => {
  await rewriteToFallback('/product/42')
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await page.goto(getServerUrl() + '/product/42')
  await expectHeading('Product 42')
  expect(requests.filter((url) => url.includes('.pageContext.json'))).to.deep.equal([])
  await page.click('a[href="/product/7"]')
  await expectHeading('Product 7')
})

test('fallback served for a URL of another route', async () => {
  await rewriteToFallback('/does-not-exist')
  await page.goto(getServerUrl() + '/does-not-exist')
  await expectHeading('Error page')
  expectLog("Can't render /does-not-exist", { filter: (log) => log.logSource === 'Browser Error' })
})

test('URL provided by onBeforePrerenderStart()', async () => {
  expect(await fetchHtml('/product/1')).toContain('"routeParams":{"id":"1"}')
  await page.goto(getServerUrl() + '/product/1')
  await expectHeading('Product 1')
})

// Same as the rewrite rule of a static host
async function rewriteToFallback(pathname: string) {
  await page.route(getServerUrl() + pathname, (route) =>
    route.fulfill({ path: path.join(outDirClient, 'product/__spa-fallback.html') }),
  )
}
async function expectHeading(text: string) {
  await autoRetry(async () => {
    expect(await page.textContent('h1')).toBe(text)
  })
}
