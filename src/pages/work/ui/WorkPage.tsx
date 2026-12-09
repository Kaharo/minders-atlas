import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { useReveal } from '@/shared/ui/DotField';
import { WORK } from '@/entities/lab';
import { ContactBlock, StudioFooter, WorkArt } from '@/widgets/lab';
import { NotFoundPage } from '@/pages/not-found';
import x from '@/shared/ui/studio.module.css';

const d = (s: number) => ({ ['--d' as string]: `${s}s` });

/** Страница проекта студии: картинка, суть, четыре факта, ссылка на продукт и следующий проект. */
export function WorkPage() {
  const { id = '' } = useParams();
  const { t, pick, locale } = useLocale();
  useReveal(locale + id);
  const studio = WORK.filter(w => w.kind === 'studio');
  const i = studio.findIndex(w => w.id === id);
  const w = studio[i];
  useEffect(() => { if (w) document.title = `${pick(w.title)} — minders lab`; window.scrollTo?.(0, 0); document.querySelector('main')?.scrollTo?.(0, 0); }, [w, pick]);
  if (!w) return <NotFoundPage />;
  const next = studio[(i + 1) % studio.length];
  const facts: [string, string][] = [
    [t('Задача', 'Challenge'), pick(w.task)],
    [t('Что сделали', 'What we built'), pick(w.built)],
    [t('Роль', 'Role'), pick(w.role)],
    [t('Статус', 'Status'), pick(w.stage)]
  ];
  return (
    <div className={x.page}>
      <section className={`${x.wrap} ${x.caseHero}`}>
        <div>
          <span className={`${x.crumbs} ${x.fade}`} style={d(0)}><Link to="/#work">{t('Работы', 'Work')}</Link> / {pick(w.title).split(' — ')[0]}</span>
          <h1 className={`${x.big} ${x.fade}`} style={d(0.1)}>{pick(w.title).split(' — ')[0]}</h1>
          <p className={`${x.lead} ${x.fade}`} style={d(0.25)}>{pick(w.summary)}</p>
          {w.link && <div className={x.fade} style={d(0.4)}><Link to={w.link.to} className={x.btn}>{pick(w.link.label)} <span className={x.arr}>→</span></Link></div>}
        </div>
        <WorkArt id={w.id} big auto />
      </section>
      <section className={x.wrap}>
        <div className={x.split}>
          <div><h2 className={x.h2} data-reveal="">{t('Проект', 'The project')}</h2></div>
          <dl className={x.facts} data-reveal="">
            {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </div>
        {next && next.id !== w.id && (
          <Link to={ROUTES.work(next.id)} className={x.next}>
            <span className={x.mono}>{t('Следующий проект', 'Next project')}</span>
            <span className={x.h2}>{pick(next.title).split(' — ')[0]} →</span>
          </Link>
        )}
      </section>
      <ContactBlock />
      <StudioFooter />
    </div>
  );
}
