import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

const SAYFALAR = ['', 'makineler.html', 'cantam.html', 'oneri.html', 'rehber.html', 'rehber/gezi.html', 'rehber/kit-lensin-yanina.html', 'rehber/terimler.html']
const LENS = 'viltrox-56mm-f1-7-air'

// Dış görseller ve Wikimedia testte istenmez: sonuç ağa bağlı kalmasın
test.beforeEach(({ page }) => page.route(/^https:/, (r) => r.abort()))
const ac = async (page: Page, yol: string) => {
  await page.goto('/' + yol)
  await expect(page.getByRole('status', { name: 'Yükleniyor' })).toHaveCount(0)
}
const kartlar = (page: Page) => page.locator('article')
// Fiyatlar günde üç kez değişir: beklenen sayılar düğmenin üstünden okunur, teste yazılmaz
const adet = async (dugme: Locator, kalip = /(\d+)$/) => Number(kalip.exec((await dugme.textContent())!.trim())![1])

for (const yol of SAYFALAR) {
  for (const [ad, boyut, tema] of [['masaüstü', { width: 1280, height: 900 }, 'light'], ['telefon', { width: 360, height: 780 }, 'dark']] as const) {
    test(`${yol || 'index'} ${ad}: hatasız, taşmasız, erişilebilir`, async ({ page }) => {
      const hatalar: string[] = []
      page.on('pageerror', (e) => hatalar.push(e.message))
      await page.setViewportSize(boyut)
      await page.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' })
      await ac(page, yol)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([])
      expect(hatalar).toEqual([])
    })
  }
}

test('yazılar JavaScript olmadan da okunur', async ({ browser }) => {
  const c = await browser.newContext({ javaScriptEnabled: false })
  const p = await c.newPage()
  await p.goto('/rehber/gezi.html')
  await expect(p).toHaveTitle('Gezi için tek lens mi, iki lens mi?')
  await expect(p.getByRole('heading', { name: 'Yağmur, toz ve deniz' })).toBeVisible()
  await expect(p.getByRole('link', { name: 'Sigma 18-50mm F2.8' })).toHaveAttribute('href', '../#l=sigma-18-50mm-f2-8')
  await c.close()
})

test('font geç gelince yazılar yerinden oynamaz', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 844 })
  await page.route(/\.woff2$/, async (r) => { await new Promise((k) => setTimeout(k, 400)); await r.continue() })
  await page.addInitScript(() => {
    const w = window as unknown as { kayma: number }
    w.kayma = 0
    new PerformanceObserver((l) => { for (const e of l.getEntries()) w.kayma += (e as unknown as { value: number }).value }).observe({ type: 'layout-shift', buffered: true })
  })
  for (const yol of ['oneri.html', 'rehber.html']) {
    await ac(page, yol)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(300) // yeniden çizim ölçüme düşsün
    expect(await page.evaluate(() => (window as unknown as { kayma: number }).kayma), yol).toBeLessThan(0.05)
  }
})

test('süzgeç listeyi daraltır, adrese yazılır ve yenileyince kalır', async ({ page }) => {
  await ac(page, '')
  const sigma = page.getByRole('button', { name: /^Sigma/ }).first()
  const sonuc = page.getByText(`${await adet(sigma)} lens`, { exact: true })
  await sigma.click()
  await expect(sonuc).toBeVisible()
  await expect(page).toHaveURL(/#b=Sigma/)
  await page.reload()
  await expect(sonuc).toBeVisible()
  await page.getByRole('button', { name: /Sigma.*kaldır/ }).click()
  await expect(page).not.toHaveURL(/b=Sigma/)
})

test('matris kutusu ve arama', async ({ page }) => {
  await ac(page, '')
  const kutu = page.getByRole('button', { name: /^Portre.*F2\.2 ile F2\.8/ })
  const sayi = await adet(kutu, /^(\d+)/)
  await kutu.click()
  await expect(page.getByText(`${sayi} lens`, { exact: true })).toBeVisible()
  await kutu.click()
  await page.getByRole('searchbox').fill('33mm f1.4')
  await expect(kartlar(page).first()).toContainText('33mm F1.4')
  await expect(kartlar(page).filter({ hasNotText: '33mm F1.4' })).toHaveCount(0)
  await page.getByRole('searchbox').fill('böyle bir lens yok')
  await expect(page.getByText('Bu seçime uyan lens yok')).toBeVisible()
  await page.getByRole('button', { name: 'Aramayı temizle' }).click()
  await expect(kartlar(page)).toHaveCount(24)
})

test('ayrıntı: adresten açılır, öneriye geçilir, Esc ile kapanır', async ({ page }) => {
  await ac(page, `#l=${LENS}`)
  const pencere = page.getByRole('dialog')
  await expect(pencere.getByRole('heading', { name: 'Viltrox 56mm F1.7 Air' })).toBeVisible()
  await expect(pencere.getByRole('heading', { name: 'Satıcılar' })).toBeVisible()
  const { violations } = await new AxeBuilder({ page }).include('[role=dialog]').analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([])
  await pencere.getByRole('button', { name: /Daha geniş/ }).click()
  await expect(page).not.toHaveURL(new RegExp(LENS))
  await page.keyboard.press('Escape')
  await expect(pencere).toHaveCount(0)
  await expect(page).not.toHaveURL(/l=/)
})

test('listem: ekle, toplamı gör, karşılaştır, temizle', async ({ page }) => {
  await ac(page, '')
  await kartlar(page).nth(0).getByRole('button', { name: /^Ekle/ }).click()
  await kartlar(page).nth(1).getByRole('button', { name: /^Ekle/ }).click()
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('fujix-liste')))!)).toHaveLength(2)
  await page.getByRole('button', { name: 'Listemi aç' }).click()
  const pencere = page.getByRole('dialog')
  await expect(pencere.getByText('Toplam', { exact: true })).toBeVisible()
  await expect(pencere.getByRole('table')).toBeVisible()
  await pencere.getByRole('button', { name: 'Listeyi temizle' }).click()
  await expect(pencere.getByText('Listen boş')).toBeVisible()
})

test('eski sitenin kayıtları açılır', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fujix-liste', '["Viltrox 56mm F1.7 Air"]')
    localStorage.setItem('fujix-canta', '{"m":["fujifilm-x-t5"],"l":["sigma-18-50mm-f2-8"]}')
    localStorage.setItem('fujix-gorunum', 'tablo')
  })
  await ac(page, '')
  await expect(page.getByRole('button', { name: /^Listem 1$/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /^Çantam 2$/ })).toBeVisible()
  await expect(page.getByRole('table', { name: '' }).last()).toBeVisible()
  await page.getByRole('button', { name: /Ağırlık.*sırala/i }).click()
  await expect(page.getByRole('columnheader', { name: /Ağırlık/ })).toHaveAttribute('aria-sort', 'ascending')
})

test('paylaşılan çanta ancak onaylanınca kaydedilir', async ({ page }) => {
  await ac(page, `cantam.html#m=fujifilm-x-t5&l=${LENS}`)
  await expect(page.getByText('Çantan boş', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Kendi çantama ekle' }).click()
  await expect(page.getByRole('heading', { name: 'Çantanın özeti' })).toBeVisible()
  await page.getByLabel('Lenslerin').fill('sigma 18-50')
  await page.getByRole('option', { name: /18-50mm F2\.8/ }).click()
  await expect(page.getByRole('link', { name: /^Çantam 3$/ })).toBeVisible()
})

test('öneri: bütçe değişince setler yenilenir, set listeye eklenir', async ({ page }) => {
  await ac(page, 'oneri.html')
  const ilk = await kartlar(page).first().textContent()
  await page.getByRole('slider').focus()
  for (let i = 0; i < 12; i++) await page.keyboard.press('ArrowRight')
  await expect(kartlar(page).first()).not.toHaveText(ilk!)
  await kartlar(page).first().getByRole('button', { name: 'Listeme ekle' }).click()
  await expect(page.getByText(/lens listene eklendi/).first()).toBeVisible()
})

test('telefonda süzgeçler tam ekran açılır', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await ac(page, '')
  await page.getByRole('button', { name: 'Filtreler' }).click()
  const pencere = page.getByRole('dialog')
  const viltrox = pencere.getByRole('button', { name: /^Viltrox/ })
  const sayi = await adet(viltrox)
  await viltrox.click()
  await pencere.getByRole('button', { name: `${sayi} lensi göster` }).click()
  await expect(pencere).toHaveCount(0)
  await expect(page.getByText(`${sayi} lens`, { exact: true })).toBeVisible()
})

test('makine ayrıntısı', async ({ page }) => {
  await ac(page, 'makineler.html')
  await page.getByRole('button', { name: 'X-T50', exact: true }).click()
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Bu makineye daha uygun lensler' })).toBeVisible()
  await expect(page).toHaveURL(/#m=fujifilm-x-t50/)
})
