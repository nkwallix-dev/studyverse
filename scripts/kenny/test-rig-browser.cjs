// Browser regression for the approved PNG-rig Kenny test tab.
// npm run build -- --base-href /studyverse/ --output-path dist/site
// npm install --no-save --package-lock=false playwright
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');

const root = path.resolve('dist/site/browser');
const shots = path.resolve('mobile-screenshots');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

const server = http.createServer((request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  if (!pathname.startsWith('/studyverse/')) return response.writeHead(404).end();
  if (pathname === '/studyverse/cloud-config.json')
    return response.writeHead(200, { 'Content-Type': 'application/json' })
      .end('{"apiKey":"","projectId":""}');
  const target = path.resolve(root, pathname.slice('/studyverse/'.length) || 'index.html');
  if (!target.startsWith(root + path.sep))
    return response.writeHead(403).end();
  fs.readFile(target, (error, content) => {
    if (error) return response.writeHead(404).end();
    response.writeHead(200, { 'Content-Type': types[path.extname(target)] || 'application/octet-stream' }).end(content);
  });
});
function browserPath() {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN;
  for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'])
    try { return execFileSync('which', [name], { encoding: 'utf8' }).trim(); } catch {}
  throw Error('Chromium is required for PNG-rig browser validation');
}
(async () => {
  assert(fs.existsSync(path.join(root, 'index.html')), 'Build output missing');
  fs.mkdirSync(shots, { recursive: true });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}/studyverse/`;
  const browser = await chromium.launch({
    executablePath: browserPath(),
    headless: true, args: ['--no-sandbox','--disable-dev-shm-usage'],
  });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem('studyverse_import_prompt_seen_v1', '1'));
    const errors = [];
    const missingRigImages = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', response => {
      if (response.url().includes('/kenny/rig/v1/') && response.status() !== 200)
        missingRigImages.push(`${response.status()} ${response.url()}`);
    });
    await page.goto(url, { waitUntil: 'load' });
    await page.locator('.dashboard-grid').waitFor({ timeout: 20000 });
    await page.locator('.navigation button[aria-label="Dino-Verse"]').click();
    await page.locator('.kenny-page').waitFor({ state:'visible' });
    await page.locator('.kenny-action-row .kenny-style-btn').click();
    await page.locator('.dino-designer-grid').waitFor({ state: 'visible' });
    assert.equal(await page.getByRole('button',{name:/Rig testen|Test · Kenny-Rig|Skin-Auswahl/}).count(),0,'Retired test mode must not be exposed');
    assert.equal(await page.locator('app-kenny-rig-preview').count(),0);
    assert(await page.locator('.dino-designer-skin-grid button').count()>0,'Skin selection remains available');
    await page.screenshot({path:path.join(shots,'kenny-rig-retired-designer-1280.png'),fullPage:true});
    await page.locator('.designer-back').click();
    assert.equal(missingRigImages.length,0);
    assert.deepEqual(errors,[],'Browser runtime error in designer');
    console.log('PASS: retired rig UI is absent; the regular skin designer remains available.');
    await context.close();
  } finally { await browser.close(); await new Promise(resolve=>server.close(resolve)); }
})().catch(e=>{console.error(e);process.exitCode=1;});
