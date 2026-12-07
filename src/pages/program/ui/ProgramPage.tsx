import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { useLoad } from '@/shared/lib/useLoad';
import { LabFooter, CONTACT } from '@/shared/ui/LabFooter';
import { userApi } from '@/entities/user';
import { getProgram, BLOCK_COLOR, progressKey, useAccess } from '@/entities/learning';
import { NotFoundPage } from '@/pages/not-found';
import s from '@/shared/ui/lab.module.css';

/** Страница программы: формат, блоки и занятия, результат. Участнику показывает прогресс. */
export function ProgramPage() {
  const { program: id } = useParams();
  const p = getProgram(id);
  const { t, pick, locale } = useLocale();
  const { access } = useAccess();
  const role = p ? access?.programs[p.id] : undefined;
  const progress = useLoad(`progress:${role}`, () => userApi.progress.get(), !!role);
  useEffect(() => { if (p) document.title = `${pick(p.title)} · minders lab`; }, [p, pick]);
  if (!p) return <NotFoundPage />;
  const done = (slug: string) => progress.data?.[progressKey(p.id, slug)]?.state === 'done';
  const doneCount = p.modules.filter(m => done(m.slug)).length;
  return (
    <div className={s.page}>
      <section className={s.hero}>
        <span className={s.small}><Link to={ROUTES.learning}>{t('Обучение', 'Learning')}</Link> / {pick(p.title)}</span>
        <span className={s.kicker}>{pick(p.audience)} · {pick(p.format)}</span>
        <h1 className={s.display}>{pick(p.title)}</h1>
        <p className={s.lead}>{pick(p.lead)}</p>
        <div className={s.row} style={{ marginTop: 4 }}>
          {role
            ? <span className={`${s.badge} ${s.ready}`} style={{ fontSize: 13, padding: '6px 12px' }}>{t(`Пройдено ${doneCount} из ${p.modules.length}`, `${doneCount} of ${p.modules.length} done`)}</span>
            : <a href={CONTACT.telegram} target="_blank" rel="noopener" className={s.cta}>{t('Записаться', 'Enrol')}</a>}
          {p.status === 'draft' && <span className={`${s.badge} ${s.draft}`}>{t('программа в разработке', 'programme in progress')}</span>}
        </div>
      </section>

      {p.blocks.map(b => (
        <section key={b.id} className={s.section}>
          <div className={s.sectionHead}>
            <h2 className={s.h2}><i className={s.dot} style={{ display: 'inline-block', background: BLOCK_COLOR[b.id], marginRight: 10, verticalAlign: 'middle', width: 10, height: 10 }} />{pick(b.title)}</h2>
            <span className={s.small}>{pick(b.text)}</span>
          </div>
          <div>
            {p.modules.filter(m => m.block === b.id).map(m => (
              <Link key={m.slug} to={ROUTES.module(p.id, m.slug)} className={s.modRow}>
                <span className={s.modNo}>{m.no}</span>
                <span className={s.modBody}>
                  <span className={s.h3}>{pick(m.title)}</span>
                  <span className={s.text} style={{ fontSize: 13.5 }}>{pick(m.goal)}</span>
                  <span className={s.small}>{t('Результат: ', 'Outcome: ')}{pick(m.artifact)}</span>
                </span>
                <span className={s.row} style={{ gap: 6, justifyContent: 'flex-end' }}>
                  {done(m.slug) && <span className={`${s.badge} ${s.ready}`}>✓ {t('пройдено', 'done')}</span>}
                  <span className={`${s.badge} ${m.status === 'ready' ? s.ready : s.draft}`}>{m.status === 'ready' ? t('готово', 'ready') : t('в разработке', 'in progress')}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}

      <section className={s.grid2}>
        <div className={s.card}>
          <h2 className={s.h3}>{t('После программы', 'After the programme')}</h2>
          <ul className={s.list}>{(p.outcomes[locale] ?? p.outcomes.ru).map(o => <li key={o}>{o}</li>)}</ul>
        </div>
        <div className={s.card}>
          <h2 className={s.h3}>{t('Сквозной кейс', 'Running case')}</h2>
          <p className={s.text}>{pick(p.case)}</p>
          <span className={s.small}>{t('Материалы: презентации, рабочие листы, шпаргалки и кейс в PDF — участникам по персональной ссылке.', 'Materials: slides, worksheets, cheat sheets and the case in PDF, for participants via a personal link.')}</span>
        </div>
      </section>
      <LabFooter />
    </div>
  );
}
