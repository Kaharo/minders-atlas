import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { useReveal } from '@/shared/ui/DotField';
import { StudioFooter } from '@/widgets/lab';
import { Avatar } from '@/widgets/team';
import { personById, type PersonRow } from '@/entities/lab/people';
import { NotFoundPage } from '@/pages/not-found';
import x from '@/shared/ui/studio.module.css';
import c from '@/pages/kanat/ui/cv.module.css';

/** Резюме участника команды: тот же лист, что у основателя. Справка — от третьего лица. */
export function PersonPage() {
  const { id } = useParams();
  const { t, pick, locale } = useLocale();
  const p = personById(id);
  useReveal(locale + (id ?? ''));
  useEffect(() => { if (p) document.title = `${pick(p.first)} ${pick(p.last)} · minders lab`; }, [p, pick]);
  if (!p) return <NotFoundPage />;
  const row = (r: PersonRow) => (
    <div key={pick(r.org) + pick(r.when)} className={c.row} data-reveal="">
      <span className={c.when}>{pick(r.when)}</span>
      <div><b className={c.org}>{pick(r.org)}</b>{r.role && <span className={c.role}>{pick(r.role)}</span>}{r.text && <p>{pick(r.text)}</p>}</div>
    </div>
  );
  return (
    <div className={x.page} key={p.id}>
      <section className={x.wrap}>
        <article className={c.sheet}>
          <header className={c.head}>
            <div className={c.headText}>
              <span className={`${c.label} ${x.fade}`} style={{ ['--d' as string]: '0.05s' }}>{t('Резюме', 'Resume')}</span>
              <span className={`${c.sub} ${x.fade}`} style={{ ['--d' as string]: '0.15s' }}>{pick(p.title)}</span>
              <h1 className={`${c.name} ${x.lines}`}>
                <span><span>{pick(p.first)} <i className={x.grad}>{pick(p.last)}</i></span></span>
              </h1>
              <div className={`${c.contacts} ${x.fade}`} style={{ ['--d' as string]: '0.5s' }}>
                <span>{pick(p.city)}</span>
                {p.links.map(l => <a key={l.href} href={l.href} target="_blank" rel="noopener">GitHub ↗</a>)}
                <Link to={ROUTES.home}>minderslab.com</Link>
              </div>
            </div>
            <div className={c.photo}>
              <div className={x.portraitBox} style={{ ['--ini' as string]: 'clamp(40px, 5vw, 72px)' }}>
                <Avatar person={p} track="intro" cols={10} rows={12} />
              </div>
            </div>
          </header>

          <section className={c.sec}>
            <h2 className={c.h}>{t('Опыт', 'Experience')}</h2>
            {p.career.map(row)}
          </section>

          <section className={c.sec}>
            <h2 className={c.h}>{t('Проекты и публикации', 'Projects & publications')}</h2>
            {p.projects.map(row)}
          </section>

          <section className={c.sec}>
            <h2 className={c.h}>{t('Образование', 'Education')}</h2>
            {p.education.map(row)}
          </section>

          <div className={c.three}>
            <section>
              <h2 className={c.h}>{t('Навыки', 'Skills')}</h2>
              <ul className={c.skills}>{p.skills.map((k, i) => <li key={pick(k)} data-reveal="" style={{ ['--d' as string]: `${i * 0.06}s` }}><span>{pick(k)}</span><i /></li>)}</ul>
            </section>
            <section>
              <h2 className={c.h}>{t('О себе', 'Statement')}</h2>
              <p className={c.text} data-reveal="">{pick(p.statement)}</p>
            </section>
            <section>
              <h2 className={c.h}>{t('Ссылки', 'Links')}</h2>
              <ul className={c.links} data-reveal="">
                {p.links.map(l => <li key={l.href}><a href={l.href} target="_blank" rel="noopener">{l.label}</a></li>)}
                <li><Link to={ROUTES.kanat}>{t('Қанат Базаралы', 'Kanat Bazaraly')}</Link><em>{t('основатель', 'founder')}</em></li>
                <li><Link to={ROUTES.about}>{t('О студии', 'About the studio')}</Link></li>
              </ul>
            </section>
          </div>
        </article>
      </section>
      <StudioFooter />
    </div>
  );
}
