// Проверка вёрстки на разных экранах: ничего не вылезает за край, панели не наезжают друг на друга, подписи не обрезаны.
// Запуск: npm run build && npm run test:ui   (нужен Playwright: npx playwright install chromium)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
// Playwright может стоять в проекте или глобально (NODE_PATH)
const { chromium } = await import('playwright').catch(() => createRequire(import.meta.url)('playwright'));

const PORT = 4188, BASE = process.env.UI_BASE || `http://localhost:${PORT}`;
const VIEWPORTS = [[360, 740], [390, 844], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const PAGES = [
  ['example', '/atlas/example'], ['example-run', '/atlas/example', 'run'], ['example-model', '/atlas/example', 'model'],
  ['glossary', '/atlas/glossary'], ['glossary-card', '/atlas/glossary/agent-loop'], ['research', '/atlas/research'], ['incidents', '/atlas/incidents'],
  ['benchmarks', '/atlas/benchmarks'], ['pulse', '/pulse'], ['about', '/about'], ['glossary-list', '/glossary'],
  ['bench', '/atlas/benchmarks/minders'], ['bench-tests', '/atlas/benchmarks/minders/tests'], ['bench-test', '/atlas/benchmarks/minders/tests/MB-AGT-003'],
  ['bench-models', '/atlas/benchmarks/minders/models'], ['bench-experiments', '/atlas/benchmarks/minders/experiments'], ['bench-method', '/atlas/benchmarks/minders/methodology'],
];

// UI_ONLY=bench,pulse — только эти экраны; UI_WIDTHS=390,1440 — только эти ширины
const only = (process.env.UI_ONLY || '').split(',').filter(Boolean), widths = (process.env.UI_WIDTHS || '').split(',').filter(Boolean).map(Number);
const pages = PAGES.filter(p => !only.length || only.includes(p[0])), viewports = VIEWPORTS.filter(v => !widths.length || widths.includes(v[0]));

/** Собирает нарушения прямо в странице. */
const audit = () => {
  const out = [], W = innerWidth, H = innerHeight, vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05; };
  const name = (e) => (e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0].replace(/^_|_[a-z0-9]+_\d+$/gi, '').slice(0, 28) : '') + ' «' + (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 24).replace(/\n/g, ' ') + '»');
  if (document.documentElement.scrollWidth > W + 1) out.push(['overflow-x', 'страница шире экрана на ' + (document.documentElement.scrollWidth - W) + 'px']);
  const scrollsX = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (/(auto|scroll|hidden)/.test(c.overflowX) && p.scrollWidth > p.clientWidth + 1) return true; } return false; };
  const clipped = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (/(auto|scroll)/.test(c.overflowY + c.overflowX)) return true; } return false; };
  document.querySelectorAll('button, a, input, [role="dialog"]').forEach(e => {
    if (!vis(e)) return; const r = e.getBoundingClientRect();
    if ((r.right > W + 2 || r.left < -2) && !scrollsX(e)) out.push(['off-screen', name(e) + ' выходит за край на ' + Math.round(Math.max(r.right - W, -r.left)) + 'px']);
    if (e.tagName !== 'INPUT' && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).textOverflow !== 'ellipsis' && getComputedStyle(e).overflowX !== 'visible') out.push(['clipped-text', name(e) + ' обрезан: ' + e.scrollWidth + ' > ' + e.clientWidth]);
    const af = getComputedStyle(e, '::after'), pad = af.content !== 'none' && parseFloat(af.top) < 0 ? -2 * parseFloat(af.top) : 0;
    if (W < 800 && (e.tagName === 'BUTTON' || e.tagName === 'A') && r.height + pad < 24 && r.width + pad < 24 && !clipped(e)) out.push(['small-target', name(e) + ' ' + Math.round(r.width) + '×' + Math.round(r.height)]);
  });
  // шапка должна оставаться в одну строку
  { const hd = document.querySelector('header'); if (hd && hd.getBoundingClientRect().height > 62) out.push(['header-wrap', 'шапка выше одной строки: ' + Math.round(hd.getBoundingClientRect().height) + 'px']); }
  // плавающие панели карты не должны перекрывать друг друга
  const panels = [...document.querySelectorAll('[class*="acc"], [class*="answer"], [class*="strip"], [class*="band"], [class*="right"], [class*="tabs"], [class*="sheet"], [class*="glass"], header, [class*="bar_"]')].filter(e => vis(e) && !e.closest('[role="dialog"]'));
  for (let i = 0; i < panels.length; i++) for (let j = i + 1; j < panels.length; j++) {
    const a = panels[i], b = panels[j]; if (a.contains(b) || b.contains(a)) continue;
    const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if (w > 6 && h > 6 && Math.min(p.bottom, q.bottom) > 0 && Math.max(p.top, q.top) < H) out.push(['overlap', name(a) + ' ↔ ' + name(b) + ' на ' + Math.round(w) + '×' + Math.round(h)]);
  }
  // подписи на самой карте (canvas) не должны уходить за её край
  const cv = document.querySelector('canvas[data-labels]'); if (cv) { const [a, b, w] = cv.dataset.labels.split(',').map(Number); if (a < -1 || b > w + 1) out.push(['map-label', 'подпись на карте выходит за край: ' + a + '…' + b + ' при ширине ' + w]); }
  // единообразие: скругления панелей
  const radii = {}; panels.forEach(e => { const r = getComputedStyle(e).borderTopLeftRadius; radii[r] = (radii[r] || 0) + 1; });
  return { out, radii };
};

let srv = null;
if (!process.env.UI_BASE) { srv = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 2500)); }
const browser = await chromium.launch(); let fails = 0; const radii = {};
for (const [w, h] of viewports) for (const [id, path, act] of pages) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.addInitScript(() => localStorage.setItem('atlas.guide.seen', '1'));
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(BASE + path); await page.waitForTimeout(1500);
  if (act === 'run') { const b = page.locator('button', { hasText: /^3 / }).first(); if (await b.count()) { await b.click(); await page.waitForTimeout(1800); } }
  if (act === 'model') { const c = await page.$('canvas'); if (c && w >= 760) { const bb = await c.boundingBox(); for (let y = 60; y < 260; y += 12) { await page.mouse.move(bb.x + bb.width * 0.62, bb.y + y); if (await page.evaluate(() => document.querySelector('canvas').style.cursor === 'pointer')) { await page.mouse.click(bb.x + bb.width * 0.62, bb.y + y); break; } } await page.waitForTimeout(700); } }
  const res = await page.evaluate(audit); errs.forEach(e => res.out.push(['js-error', e]));
  Object.entries(res.radii).forEach(([k, v]) => { radii[k] = (radii[k] || 0) + v; });
  if (res.out.length) { fails += res.out.length; console.log(`\n✗ ${id} @ ${w}×${h}`); [...new Set(res.out.map(x => '   ' + x[0] + ': ' + x[1]))].forEach(l => console.log(l)); if (process.env.UI_SHOTS) await page.screenshot({ path: `${process.env.UI_SHOTS}/${id}-${w}.png` }); }
  await page.close();
}
await browser.close(); if (srv) srv.kill();
console.log('\nскругления панелей:', radii);
console.log(fails ? `\nнайдено нарушений: ${fails}` : '\nвёрстка в порядке на всех экранах');
process.exit(fails ? 1 : 0);
