import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { useLoad } from '@/shared/lib/useLoad';
import { LabFooter } from '@/shared/ui/LabFooter';
import { userApi, useSession } from '@/entities/user';
import { getProgram, learningApi, progressKey, useAccess, fmtSize, BLOCK_COLOR, type FileItem } from '@/entities/learning';
import { NotFoundPage } from '@/pages/not-found';
import s from '@/shared/ui/lab.module.css';

const ext = (f: FileItem) => (f.name.split('.').pop() ?? '').slice(0, 4) || 'file';

function Files({ items }: { items: FileItem[] }) {
  return <div className={s.section} style={{ gap: 8 }}>{items.map(f => (
    <a key={f.id} href={learningApi.fileUrl(f.id)} target="_blank" rel="noopener" className={s.file}>
      <span className={s.ext}>{ext(f)}</span>
      <span style={{ flex: 1, minWidth: 0 }}><span className={s.h3} style={{ display: 'block', fontSize: 14 }}>{f.title}</span><span className={s.small}>{f.name} · {fmtSize(f.size)}</span></span>
      <span className={s.link}>↓</span>
    </a>
  ))}</div>;
}

/** Страница занятия: цель, темы, результат, термины Atlas. Материалы — только участникам программы. */
export function ModulePage() {
  const { program: pid, module: slug } = useParams();
  const p = getProgram(pid);
  const m = p?.modules.find(x => x.slug === slug);
  const { t, pick, locale } = useLocale();
  const { user } = useSession();
  const { access, loading } = useAccess();
  const role = p ? access?.programs[p.id] : undefined;
  const files = useLoad(`files:${pid}:${slug}:${role}`, () => learningApi.files(pid!, slug), !!role);
  const progress = useLoad(`progress:${role}`, () => userApi.progress.get(), !!role);
  const [done, setDone] = useState<boolean | null>(null);
  useEffect(() => { if (m) document.title = `${m.no}. ${pick(m.title)} · minders lab`; }, [m, pick]);
  if (!p || !m) return <NotFoundPage />;
  const key = progressKey(p.id, m.slug);
  const isDone = done ?? progress.data?.[key]?.state === 'done';
  const i = p.modules.indexOf(m);
  const prev = p.modules[i - 1], next = p.modules[i + 1];
  const block = p.blocks.find(b => b.id === m.block)!;
  const items = files.data?.items ?? [];
  const forAll = items.filter(f => f.audience === 'participant'), forTeacher = items.filter(f => f.audience === 'instructor');
  return (
    <div className={s.page}>
      <section className={s.hero}>
        <span className={s.small}><Link to={ROUTES.learning}>{t('Обучение', 'Learning')}</Link> / <Link to={ROUTES.program(p.id)}>{pick(p.title)}</Link> / {m.no}</span>
        <span className={s.row} style={{ gap: 8 }}>
          <i className={s.dot} style={{ background: BLOCK_COLOR[m.block] }} /><span className={s.kicker}>{pick(block.title)} · {t('занятие', 'session')} {m.no} · {m.minutes} {t('мин', 'min')}</span>
          <span className={`${s.badge} ${m.status === 'ready' ? s.ready : s.draft}`}>{m.status === 'ready' ? t('готово', 'ready') : t('в разработке', 'in progress')}</span>
        </span>
        <h1 className={s.h1}>{pick(m.title)}</h1>
        <p className={s.lead}>{pick(m.goal)}</p>
      </section>

      <section className={s.grid2}>
        <div className={s.card}>
          <h2 className={s.h3}>{t('Темы занятия', 'Topics')}</h2>
          <ul className={s.list}>{(m.topics[locale] ?? m.topics.ru).map(x => <li key={x}>{x}</li>)}</ul>
        </div>
        <div className={s.card}>
          <h2 className={s.h3}>{t('Результат для руководителя', 'Outcome for the leader')}</h2>
          <p className={s.text}>{pick(m.artifact)}</p>
          <h2 className={s.h3} style={{ marginTop: 6 }}>{t('Термины в Atlas', 'Terms in the Atlas')}</h2>
          <div className={s.chips}>{m.terms.map(x => <Link key={x.key} to={ROUTES.term(x.key)} className={s.chip}>{locale === 'en' ? x.en : x.ru}</Link>)}</div>
        </div>
      </section>

      <section className={s.card}>
        <div className={s.sectionHead}>
          <h2 className={s.h2}>{t('Материалы', 'Materials')}</h2>
          {role && <button type="button" className={isDone ? s.ghost : s.cta} onClick={async () => { const v = !isDone; setDone(v); await userApi.progress.set(key, v ? 'done' : null).catch(() => setDone(!v)); }}>
            {isDone ? t('✓ Пройдено', '✓ Done') : t('Отметить как пройденное', 'Mark as done')}
          </button>}
        </div>
        {loading ? <span className={s.small}>…</span>
          : !role ? (
            <div className={s.lock}>
              <span style={{ fontSize: 22 }}>🔒</span>
              <span className={s.section} style={{ gap: 4 }}>
                <span className={s.h3}>{user ? t('У вас пока нет доступа к этой программе', 'You do not have access to this programme yet') : t('Материалы открываются участникам программы', 'Materials are for programme participants')}</span>
                <span className={s.text} style={{ fontSize: 13.5 }}>{t('Преподаватель присылает персональную ссылку. Она открывается один раз и привязывается к вашему аккаунту. Для другого устройства попросите новую ссылку.', 'Your instructor sends a personal link. It opens once and is tied to your account. For another device, ask for a new link.')}</span>
              </span>
            </div>
          ) : files.loading ? <span className={s.small}>…</span>
          : files.error ? <span className={s.small}>{files.error}</span>
          : !items.length ? <span className={s.text}>{t('Материалы к этому занятию ещё не загружены.', 'Materials for this session are not uploaded yet.')}</span>
          : <>
            {forAll.length > 0 && <Files items={forAll} />}
            {forTeacher.length > 0 && <><span className={s.kicker} style={{ marginTop: 8 }}>{t('только для преподавателя', 'instructor only')}</span><Files items={forTeacher} /></>}
          </>}
      </section>

      <section className={s.row} style={{ justifyContent: 'space-between' }}>
        {prev ? <Link to={ROUTES.module(p.id, prev.slug)} className={s.ghost}>← {prev.no}. {pick(prev.title)}</Link> : <span />}
        {next && <Link to={ROUTES.module(p.id, next.slug)} className={s.ghost}>{next.no}. {pick(next.title)} →</Link>}
      </section>
      <LabFooter />
    </div>
  );
}
