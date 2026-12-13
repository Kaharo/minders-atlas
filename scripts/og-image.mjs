// Собирает public/og.png (1200×630) с единственным логотипом — знаком minders-mark.svg.
// Запуск: node scripts/og-image.mjs   (нужен Google Chrome / Chromium; путь — CHROME или google-chrome)
import { writeFile, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve('.');
const chrome = process.env.CHROME || 'google-chrome';
const font = f => `url(file://${root}/public/fonts/${f})`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Inter;font-weight:400;src:${font('Inter-Regular.woff2')}}
@font-face{font-family:'Inter Display';font-weight:800;src:${font('InterDisplay-ExtraBold.woff2')}}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#F4F5F9;color:#0D1220;font-family:Inter,sans-serif;padding:70px 80px}
.wm{display:inline-flex;align-items:baseline;gap:.3em;font-family:'Inter Display',Inter,sans-serif;font-weight:800;letter-spacing:-.035em;line-height:1;font-size:44px;white-space:nowrap}
.wm img{height:.56em}
.g{background:linear-gradient(90deg,#7650F5,#365CF5 50%,#239DE9);-webkit-background-clip:text;background-clip:text;color:transparent}
h1{margin-top:110px;font-family:'Inter Display',Inter,sans-serif;font-weight:800;font-size:68px;letter-spacing:-.03em;line-height:1.08}
p{margin-top:34px;font-size:24px;color:#656C7E}
</style></head><body>
<span class="wm"><img src="file://${root}/public/brand/minders-mark.svg">minders <span class="g">lab</span></span>
<h1>We build applied AI systems for <span class="g">real enterprise workflows.</span></h1>
<p>minderslab.com · Astana</p>
</body></html>`;
const tmp = resolve('.og-tmp.html');
await writeFile(tmp, html);
execFileSync(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--window-size=1200,630', `--screenshot=${resolve('public/og.png')}`, `file://${tmp}`], { stdio: 'ignore' });
await rm(tmp);
console.log('public/og.png');
