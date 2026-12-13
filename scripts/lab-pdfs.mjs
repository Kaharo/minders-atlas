// Собирает PDF-материалы minders lab в public/files из data/learning/programs.json и текстов студии.
// Запуск: node scripts/lab-pdfs.mjs   (нужен Google Chrome / Chromium; путь — CHROME или google-chrome)
// Оба файла — черновики v0.1 на согласование владельца: в production только после его одобрения.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve('.');
const chrome = process.env.CHROME || 'google-chrome';
const prog = JSON.parse(await readFile('data/learning/programs.json', 'utf8')).programs[0];
const VERSION = 'v0.1 · 08.12.2026 · draft for review';
const font = f => `url(file://${root}/public/fonts/${f})`;
// Логотип один: знак public/brand/minders-mark.svg + живой текст. Других вариантов нет.
const wm = (n, px) => `<span style="display:inline-flex;align-items:baseline;gap:.3em;font-family:'Inter Display',Inter,sans-serif;font-weight:800;letter-spacing:-.035em;line-height:1;font-size:${px}px;color:#0D1220;white-space:nowrap"><img src="file://${root}/public/brand/minders-mark.svg" style="height:.56em">minders <span class="g">${n}</span></span>`;
const COLORS = { understand: '#7650F5', build: '#365CF5', lead: '#239DE9' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const base = (size, body) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Inter;font-weight:400;src:${font('Inter-Regular.woff2')}}
@font-face{font-family:Inter;font-weight:500;src:${font('Inter-Medium.woff2')}}
@font-face{font-family:Inter;font-weight:600;src:${font('Inter-SemiBold.woff2')}}
@font-face{font-family:Inter;font-weight:700;src:${font('Inter-Bold.woff2')}}
@font-face{font-family:'Inter Display';font-weight:800;src:${font('InterDisplay-ExtraBold.woff2')}}
@font-face{font-family:'JetBrains Mono';font-weight:400;src:${font('JetBrainsMono-Regular.woff2')}}
@page{size:${size};margin:0}
*{box-sizing:border-box;margin:0}
body{font-family:Inter,sans-serif;color:#0D1220;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{position:relative;overflow:hidden;background:#F4F5F9;page-break-after:always}
.k{font-family:'JetBrains Mono',monospace;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:#656C7E}
.d{font-family:'Inter Display',Inter,sans-serif;font-weight:800;letter-spacing:-.03em;line-height:1.04}
.g{background:linear-gradient(90deg,#7650F5,#365CF5 50%,#1F86CC);-webkit-background-clip:text;background-clip:text;color:transparent}
.m{color:#656C7E}
.rule{border-top:1px solid #DADDE6}
.foot{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;font-size:10px;color:#656C7E}
</style></head><body>${body}</body></html>`;

// ------------------------------------------------------------------ Studio Overview, 16:9, 5 страниц
const S = (n, inner) => `<section class="page" style="width:1280px;height:720px;padding:64px 72px">${inner}<div class="foot" style="padding:0 72px 30px"><span>minders lab — Studio Overview · ${VERSION}</span><span>${n} / 5</span></div></section>`;
const studio = base('1280px 720px', [
  S(1, `${wm('lab', 34)}<div style="margin-top:120px;max-width:980px"><div class="d" style="font-size:66px">We build applied AI systems for <span class="g">real enterprise workflows.</span></div>
  <p style="margin-top:28px;font-size:21px;line-height:1.5;color:#3D4258;max-width:880px">minders lab is an AI engineering studio focused on enterprise agents, AI-native products and locally hosted inference. We design around the workflow, then build, evaluate and iterate with the people who use it.</p></div>
  <p class="k" style="position:absolute;left:72px;bottom:64px">Astana, Kazakhstan · minderslab.com</p>`),
  S(2, `<p class="k">The work we take on</p><div class="d" style="font-size:44px;margin-top:14px;max-width:900px">Four kinds of work, one rule: <span class="g">start with one workflow</span>.</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 48px;margin-top:44px">${[
    ['Enterprise agents and assistants', 'Built around a specific internal workflow: documents, checks, briefs, requests.'],
    ['AI-native products', 'From a narrow prototype to a product that holds up with real users.'],
    ['Locally hosted inference', 'Models inside your perimeter, model choice per task, an explicit quality–latency–cost trade-off.'],
    ['Leadership training', 'Programmes after which a leader understands AI and owns an implementation plan.']
  ].map(([k, v]) => `<div class="rule" style="padding:20px 0 26px"><div style="font-size:21px;font-weight:600">${k}</div><p class="m" style="font-size:16px;line-height:1.5;margin-top:8px">${v}</p></div>`).join('')}</div>`),
  S(3, `<p class="k">How we build and evaluate</p><div class="d" style="font-size:44px;margin-top:14px;max-width:960px">A narrow prototype, <span class="g">a test set, then a decision.</span></div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0 36px;margin-top:56px">${[
    ['01', 'Map the workflow', 'Who does what, and when. Where a mistake costs the most. What a useful result looks like.'],
    ['02', 'Build narrow', 'One task, real documents and users, an explicit metric agreed before we start.'],
    ['03', 'Evaluate and decide', 'A test set, quality checks and feedback. Then improve, scale or stop.']
  ].map(([n, k, v]) => `<div class="rule" style="padding-top:20px"><span class="k">${n}</span><div style="font-size:22px;font-weight:600;margin-top:10px">${k}</div><p class="m" style="font-size:16px;line-height:1.5;margin-top:10px">${v}</p></div>`).join('')}</div>`),
  S(4, `<p class="k">Example · minders lab work</p><div class="d" style="font-size:44px;margin-top:14px">AI Literacy &amp; Leadership</div>
  <div style="display:grid;grid-template-columns:150px 1fr;gap:16px 28px;margin-top:40px;font-size:17px;line-height:1.5;max-width:1040px">
  <span class="m">Problem</span><span>Leaders need a shared language with their technical teams and an AI plan they own.</span>
  <span class="m">What we built</span><span>A one-to-one programme of eight 90-minute sessions across Understand, Build and Lead. Session 01 has slides, an instructor guide, a demo library and a teaching case on synthetic data.</span>
  <span class="m">Role</span><span>minders lab: curriculum, materials, delivery.</span>
  <span class="m">Stage</span><span>Session 01 ready; sessions 02–08 in development.</span>
  <span class="m">Also</span><span>minders atlas — an open engineering atlas of AI systems with a daily industry Pulse, at minderslab.com/atlas.</span></div>`),
  S(5, `<p class="k">Team and contact</p><div class="d" style="font-size:44px;margin-top:14px;max-width:960px">A small team across <span class="g">product, design and engineering.</span></div>
  <p style="font-size:18px;line-height:1.55;color:#3D4258;margin-top:26px;max-width:980px">Our work covers frontend and backend development, UX/UI and applied AI. We start by mapping the workflow and defining what a useful result looks like. Then we build a narrow prototype and use evaluation and feedback to decide what to improve before rollout.</p>
  <div class="rule" style="margin-top:40px;padding-top:22px;display:grid;grid-template-columns:1fr 1fr;gap:28px;font-size:16px;line-height:1.5">
  <div><div style="font-weight:600;font-size:19px">Kanat Bazaraly, founder</div><p class="m" style="margin-top:6px">Applied AI Engineering &amp; Product Leadership. Profile: minderslab.com/about/kanat</p></div>
  <div><div style="font-weight:600;font-size:19px">Get in touch</div><p class="m" style="margin-top:6px">linkedin.com/in/kanat-bazaraly<br>minderslab.com · minders.kz</p></div></div>`)
].join(''));

// ------------------------------------------------------------------ Программа, A4, EN + RU
const P = (lang) => {
  const L = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o[lang] ?? o.ru : o);
  const T = (ru, en) => (lang === 'en' ? en : ru);
  const blocks = prog.blocks.map(b => `<div style="margin-top:16px"><div style="display:flex;align-items:center;gap:8px"><i style="width:9px;height:9px;border-radius:50%;background:${COLORS[b.id]}"></i><b style="font-size:13px">${esc(L(b.title))}</b><span class="m" style="font-size:11px">${esc(L(b.text))}</span></div>
    ${prog.modules.filter(m => m.block === b.id).map(m => `<div class="rule" style="display:grid;grid-template-columns:34px 1fr;gap:2px 12px;padding:9px 0"><span class="d" style="font-size:17px;color:#9AA3B8">${m.no}</span><div><div style="font-size:13px;font-weight:600">${esc(L(m.title))}${m.status === 'ready' ? ` <span style="font-size:9.5px;font-weight:600;color:#15803d;background:#DCFCE7;border-radius:9px;padding:1px 6px;margin-left:4px">${T('готово', 'ready')}</span>` : ''}</div><div class="m" style="font-size:11px;line-height:1.45;margin-top:2px">${esc(L(m.goal))}</div><div style="font-size:10.5px;line-height:1.4;margin-top:3px;color:#3D4258">${T('Результат: ', 'Outcome: ')}${esc(L(m.artifact))}</div></div></div>`).join('')}</div>`).join('');
  return `<section class="page" style="width:210mm;height:297mm;padding:16mm 16mm 14mm">
  <div style="display:flex;justify-content:space-between;align-items:center">${wm('learning', 22)}<span class="k">${T('программа', 'programme')} · ${lang.toUpperCase()}</span></div>
  <div class="d" style="font-size:34px;margin-top:22px">${esc(L(prog.title))}</div>
  <p class="k" style="margin-top:8px">${esc(L(prog.audience))} · ${esc(L(prog.format))}</p>
  <p style="font-size:12.5px;line-height:1.5;margin-top:10px;color:#3D4258">${esc(L(prog.lead))}</p>
  ${blocks}
  <div class="rule" style="margin-top:12px;padding-top:10px;display:grid;grid-template-columns:1fr 1fr;gap:16px;font-size:11px;line-height:1.45">
    <div><b>${T('После программы', 'After the programme')}</b><ul style="padding-left:14px;margin-top:4px">${(prog.outcomes[lang] ?? prog.outcomes.ru).map(o => `<li>${esc(o)}</li>`).join('')}</ul></div>
    <div><b>${T('Сквозной кейс', 'Running case')}</b><p class="m" style="margin-top:4px">${esc(L(prog.case))}</p></div></div>
  <div class="foot" style="padding:0 16mm 9mm"><span>minders lab · minderslab.com/learning/ai-literacy</span><span>${VERSION}</span></div></section>`;
};
const programme = base('210mm 297mm', P('en') + P('ru'));

await mkdir('public/files', { recursive: true });
for (const [name, html] of [['minders-lab-studio-overview', studio], ['ai-literacy-leadership-programme', programme]]) {
  const tmp = resolve(`.tmp-${name}.html`);
  await writeFile(tmp, html);
  execFileSync(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files', `--print-to-pdf=public/files/${name}.pdf`, `file://${tmp}`], { stdio: 'ignore' });
  await rm(tmp);
  console.log('готово', `public/files/${name}.pdf`);
}
