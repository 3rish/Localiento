import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

async function ready(page) {
  await page.goto('/');
  await expect(page.locator('#load-state')).toBeHidden();
  await expect(page.locator('#drawing').locator('polygon, path').first()).toBeVisible();
}

for (const viewport of [{ width: 1440, height: 960 }, { width: 390, height: 844 }]) {
  test(`selecting a building and room preserves zoom at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await ready(page);
    for (let step = 0; step < 3; step++) await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
    await expect(page.locator('#zoom-level')).toHaveText('220%');
    await page.locator('#overlays text').filter({ hasText: /^Clinic$/ }).click();
    await expect(page.locator('#place-name')).toHaveText('Clinic');
    await expect(page.locator('#zoom-level')).toHaveText('220%');
    await page.getByRole('button', { name: 'Ground floor', exact: true }).click();
    await page.locator('#rooms button').filter({ hasText: 'F-101' }).click();
    await expect(page.locator('#place-name')).toHaveText('F-101');
    await expect(page.locator('#zoom-level')).toHaveText('220%');
    await page.getByRole('searchbox').fill('D201');
    await page.getByRole('searchbox').press('Enter');
    await expect(page.locator('#place-name')).toHaveText('D-201');
    await expect(page.locator('#zoom-level')).toHaveText('220%');
    await page.getByRole('button', { name: 'Ground floor', exact: true }).click();
    await expect(page.locator('#zoom-level')).toHaveText('220%');
    const resized = { width: viewport.width, height: viewport.height - 100 };
    await page.setViewportSize(resized);
    await expect(page.locator('#zoom-level')).toHaveText('220%');
    await page.getByRole('button', { name: 'Reset view' }).click();
    await expect(page.locator('#zoom-level')).toHaveText('100%');
  });

  test(`building overview waits for an explicit floor choice at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await ready(page);
    await page.locator('#overlays text').filter({ hasText: /^Clinic$/ }).click();
    await expect(page.locator('#place-name')).toHaveText('Clinic');
    await expect(page.locator('#floor-list button[aria-pressed=true]')).toHaveCount(0);
    await expect(page.locator('.floor-highlight')).toHaveCount(0);
    await expect(page.locator('.building-highlight')).toHaveAttribute('fill', '#8c1420');
    await expect(page.locator('#rooms')).toBeEmpty();
    await expect(page.locator('#selection-caption')).toHaveText('Selected building');
    for (let turn = 0; turn < 4; turn++) {
      await page.locator('#rotate').click();
      await expect(page.locator('.building-highlight')).toHaveCount(1);
      await expect(page.locator('.floor-highlight')).toHaveCount(0);
    }
    await page.getByRole('button', { name: 'Ground floor', exact: true }).click();
    await expect(page.locator('#floor-list button[aria-pressed=true]')).toHaveText('Ground floor');
    await expect(page.locator('.building-highlight')).toHaveCount(0);
    await expect(page.locator('.floor-highlight')).toHaveCount(1);
    await page.locator('#overlays text').filter({ hasText: /^Clinic$/ }).click();
    await expect(page.locator('.floor-highlight')).toHaveCount(0);
    await expect(page.locator('#floor-list button[aria-pressed=true]')).toHaveCount(0);
    await expect(page.locator('.building-highlight')).toHaveCount(1);
    await page.getByRole('searchbox').fill('D201');
    await page.getByRole('searchbox').press('Enter');
    await expect(page.locator('#place-name')).toHaveText('D-201');
    await expect(page.locator('#floor-list button[aria-pressed=true]')).toHaveText('Floor 2');
    await expect(page.locator('.floor-highlight')).toHaveCount(1);
    await expect(page.locator('.building-highlight')).toHaveCount(0);
    await page.locator('#back').click();
    await page.getByRole('searchbox').fill('Building D');
    await page.getByRole('searchbox').press('Enter');
    await expect(page.locator('#place-name')).toHaveText('Building D');
    await expect(page.locator('#floor-list button[aria-pressed=true]')).toHaveCount(0);
    await expect(page.locator('.building-highlight')).toHaveCount(1);
  });
}

test('desktop directory, room selection, rotation, reset, and read-only controls', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 960 });
  await ready(page);
  await expect(page.locator('.destination-row')).toHaveCount(25);
  await page.screenshot({ path: '.cache/localiento-desktop.png' });
  await page.getByRole('searchbox').fill('D201');
  await page.getByRole('searchbox').press('Enter');
  await expect(page.locator('#place-name')).toHaveText('D-201');
  await expect(page.locator('#floor-list button[aria-pressed=true]')).toHaveText('Floor 2');
  await expect(page.locator('.floor-highlight polygon, .floor-highlight path').first()).toBeAttached();
  const originalView = await page.locator('#drawing').innerHTML();
  for (const name of ['East', 'North', 'West', 'South']) {
    await page.locator('#rotate').click();
    await expect(page.locator('#view-name')).toHaveText(name + ' view');
    await expect(page.locator('#place-name')).toHaveText('D-201');
    await expect(page.locator('.floor-highlight polygon, .floor-highlight path').first()).toBeAttached();
  }
  expect(await page.locator('#drawing').innerHTML()).toBe(originalView);
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await expect(page.locator('#zoom-level')).toHaveText('130%');
  await page.getByRole('button', { name: 'Reset view' }).click();
  await expect(page.locator('#zoom-level')).toHaveText('100%');
  await page.screenshot({ path: '.cache/localiento-selection.png' });
  await expect(page.getByRole('button', { name: /rename|add room|export|import|delete/i })).toHaveCount(0);
  await expect(page.locator('dialog')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('keyboard search, floor browsing, empty search, and about dialog', async ({ page }) => {
  await ready(page);
  await page.getByRole('searchbox').fill('library');
  await page.getByRole('searchbox').press('ArrowDown');
  await expect(page.locator('#results button').first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#place-name')).toHaveText('Library');
  await page.getByRole('button', { name: 'Ground floor', exact: true }).click();
  await expect(page.locator('#place-name')).toHaveText('Building B');
  await page.locator('#back').click();
  await page.getByRole('searchbox').fill('unlisted-destination');
  await expect(page.getByRole('heading', { name: 'No matching places' })).toBeVisible();
  await page.getByRole('searchbox').press('Escape');
  await expect(page.getByRole('searchbox')).toHaveValue('');
  await page.getByRole('button', { name: 'Buildings', exact: true }).click();
  await expect(page.locator('.destination-row')).toHaveCount(13);
  await page.getByRole('button', { name: 'About this map' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'Close about this map' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.getByRole('button', { name: 'About this map' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('button', { name: 'About this map' })).toBeFocused();
  await page.locator('#map').focus();
  const before = await page.locator('#map').getAttribute('viewBox');
  await page.keyboard.press('ArrowRight');
  expect(await page.locator('#map').getAttribute('viewBox')).not.toBe(before);
  await page.keyboard.press('Home');
  expect(await page.locator('#map').getAttribute('viewBox')).toBe(before);
});

test('mobile panel, room selection, map tap and pan, and narrow layout', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await ready(page);
  await expect(page.locator('#panel-toggle')).toHaveAttribute('aria-expanded', 'false');
  await page.screenshot({ path: '.cache/localiento-mobile.png' });
  await page.getByRole('searchbox').fill('clinic');
  await expect(page.locator('#panel-toggle')).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#results button').first().click();
  await expect(page.locator('#place-name')).toHaveText('Clinic');
  await page.screenshot({ path: '.cache/localiento-mobile-selection.png' });
  await page.locator('#panel-toggle').click();
  await expect(page.locator('#panel-toggle')).toHaveAttribute('aria-expanded', 'false');
  const before = await page.locator('#map').getAttribute('viewBox');
  const box = await page.locator('#map').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2 + 30, { steps: 6 });
  await page.mouse.up();
  expect(await page.locator('#map').getAttribute('viewBox')).not.toBe(before);
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole('searchbox')).toBeVisible();
  await expect(page.locator('#rotate')).toBeVisible();
  await page.setViewportSize({ width: 667, height: 375 });
  await expect(page.getByRole('searchbox')).toBeVisible();
  await expect(page.locator('#rotate')).toBeVisible();
  expect((await page.locator('#map').boundingBox()).height).toBeGreaterThan(200);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: '.cache/localiento-landscape.png' });
});

test('load failure offers retry and recovers without any saved room overrides', async ({ page }) => {
  let fail = true;
  await page.route('**/map.json', (route) => fail ? route.fulfill({ status: 503, body: 'Unavailable' }) : route.continue());
  await page.addInitScript(() => localStorage.setItem('campus-map.viewer.rooms.v1:/', JSON.stringify({
    names: { 'place/building/F': 'Overridden clinic' }, added: {}
  })));
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
  await expect(page.locator('#rotate')).toBeDisabled();
  fail = false;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('#load-state')).toBeHidden();
  await page.getByRole('searchbox').fill('clinic');
  await expect(page.locator('#results button').first()).toContainText('Clinic');
  await expect(page.locator('#results')).not.toContainText('Overridden');
});

test('basement destinations remain highlighted through every camera view', async ({ page }) => {
  await ready(page);
  await page.getByRole('searchbox').fill('Tourism');
  await page.getByRole('searchbox').press('Enter');
  await expect(page.locator('#place-name')).toHaveText('Tourism');
  await expect(page.locator('#floor-list button[aria-pressed=true]')).toHaveText('Basement 1');
  for (let turn = 0; turn < 4; turn++) {
    await expect(page.locator('.floor-highlight').locator('polygon, path').first()).toBeAttached();
    await page.locator('#rotate').click();
    await expect(page.locator('#place-name')).toHaveText('Tourism');
  }
});

test('touch pinch, touch pan, and tapping a building work on a phone viewport', async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 844 },
    baseURL: 'http://127.0.0.1:4174' });
  const page = await context.newPage();
  try {
    await ready(page);
    const client = await context.newCDPSession(page);
    const before = await page.locator('#map').getAttribute('viewBox');
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [
      { x: 150, y: 330, id: 0 }, { x: 230, y: 330, id: 1 }
    ] });
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [
      { x: 110, y: 330, id: 0 }, { x: 270, y: 330, id: 1 }
    ] });
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    expect(await page.locator('#map').getAttribute('viewBox')).not.toBe(before);
    await expect(page.locator('#zoom-level')).not.toHaveText('100%');
    const zoomed = await page.locator('#map').getAttribute('viewBox');
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 90, y: 200, id: 0 }] });
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 140, y: 230, id: 0 }] });
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    expect(await page.locator('#map').getAttribute('viewBox')).not.toBe(zoomed);
    await page.getByRole('button', { name: 'Reset view' }).tap();
    await page.locator('#overlays text').filter({ hasText: /^Clinic$/ }).tap();
    await expect(page.locator('#place-name')).toHaveText('Clinic');
    await expect(page.locator('#panel-toggle')).toHaveAttribute('aria-expanded', 'true');
  } finally {
    await context.close();
  }
});

test('relative assets and map fetch work beneath a GitHub Pages project path', async ({ page }) => {
  await page.route('**/Localiento/**', async (route) => {
    const filename = new URL(route.request().url()).pathname.replace('/Localiento/', '') || 'index.html';
    const body = await readFile(new URL('../dist/' + filename, import.meta.url));
    const contentType = filename.endsWith('.js') ? 'text/javascript' : filename.endsWith('.css') ? 'text/css'
      : filename.endsWith('.woff2') ? 'font/woff2'
      : filename.endsWith('.svg') ? 'image/svg+xml'
      : filename.endsWith('.json') ? 'application/json' : 'text/html';
    await route.fulfill({ status: 200, contentType, body });
  });
  await page.goto('/Localiento/');
  await expect(page.locator('#load-state')).toBeHidden();
  await expect(page.locator('.destination-row')).toHaveCount(25);
  await page.getByRole('link', { name: 'Privacy', exact: true }).click();
  await expect(page).toHaveURL(/\/Localiento\/privacy.html$/);
  await expect(page.getByRole('heading', { name: 'Privacy notice', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Terms of use', exact: true }).click();
  await expect(page).toHaveURL(/\/Localiento\/terms.html$/);
});

test('map links to the published Buklat guide and readable static site notices', async ({ page }) => {
  await ready(page);
  await expect(page.locator('.panel-footer').getByRole('link', { name: 'Read Buklat' }))
    .toHaveAttribute('href', 'https://larpees.github.io/Buklat/');
  await page.getByRole('link', { name: 'Terms', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Terms of use', exact: true })).toBeVisible();
  await expect(page.locator('script')).toHaveCount(0);
  await page.getByRole('link', { name: 'Privacy notice', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Privacy notice', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Hosting and technical information' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'jeraldabihaypascual@gmail.com', exact: true }))
    .toHaveAttribute('href', 'mailto:jeraldabihaypascual@gmail.com');
  await expect(page.getByRole('link', { name: 'GitHub Pages data collection' }))
    .toHaveAttribute('href', 'https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection');
  await page.screenshot({ path: '.cache/localiento-privacy.png', fullPage: true });
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole('link', { name: 'Back to map', exact: true })).toBeVisible();
});

test('notices remain accessible with the mobile destination panel expanded', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await ready(page);
  await expect(page.getByRole('link', { name: 'Privacy', exact: true })).toBeVisible();
  await page.screenshot({ path: '.cache/localiento-notices-mobile.png' });
  await page.getByRole('searchbox').focus();
  await expect(page.locator('.panel-footer')).toBeHidden();
  await page.getByRole('button', { name: 'About this map' }).click();
  await page.locator('.notice-links').getByRole('link', { name: 'Privacy notice', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Privacy notice', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Back to map', exact: true }).click();
  await expect(page.locator('#load-state')).toBeHidden();
});

test('search and map activity stay local without app cookies or browser storage', async ({ page, context }) => {
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await ready(page);
  await page.evaluate(() => document.fonts.ready);
  const loaded = requests.length;
  await page.getByRole('searchbox').fill('E-201');
  await page.getByRole('searchbox').press('Enter');
  await expect(page.locator('#place-name')).toHaveText('E-201');
  await page.locator('#rotate').click();
  expect(requests.length).toBe(loaded);
  expect(requests.every((url) => url.startsWith('http://127.0.0.1:4174/'))).toBe(true);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage) })))
    .toEqual({ local: [], session: [] });
});
