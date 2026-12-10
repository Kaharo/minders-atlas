import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { useReveal } from '@/shared/ui/DotField';
import { Icon } from '@/shared/ui/icons';
import { ShardAssembly } from '@/shared/ui/ShardAssembly';
import { CountUp } from '@/shared/ui/CountUp';
import { DIRECTIONS } from '@/entities/lab/portfolio';
import { ContactBlock, StudioFooter } from '@/widgets/lab';
import { NotFoundPage } from '@/pages/not-found';
import x from '@/shared/ui/studio.module.css';
import m from '@/shared/ui/mosaic.module.css';

const d = (s: number) => ({ ['--d' as string]: `${s}s` });

/** Страница направления: что это, чем отличается, какие продукты построены. */
export function DirectionPage() {
  const { id = '' } = useParams();
  const { t, pick, locale } = useLocale();
  useReveal(locale + id);
  const i = DIRECTIONS.findIndex(g => g.id === id);
  const g = DIRECTIONS[i];
  useEffect(() => { if (g) document.title = `${pick(g.title)} — minders lab`; document.querySelector('main')?.scrollTo?.(0, 0); }, [g, pick]);
  if (!g) return <NotFoundPage />;
  const next = DIRECTIONS[(i + 1) % DIRECTIONS.length];
  const wide = g.items.some(it => it.points);
  return (
    <div className={x.page}>
      <section className={`${x.wrap} ${x.dirHero}`}>
        <span className={`${x.crumbs} ${x.fade}`} style={d(0)}><Link to={ROUTES.products}>{t('Продукты', 'Products')}</Link> / {pick(g.title)}</span>
        <div className={`${m.box} ${x.dirBanner}`} key={g.id}>
          <ShardAssembly className={m.canvas} palette={[...g.palette, g.palette[0]]} track="intro" cols={14} rows={6} tone="dark" />
          <h1 className={`${m.badge} ${m.auto} ${x.dirBadge}`}><span className={m.icon}><Icon name={g.icon} size={40} white /></span><span className={m.name}>{pick(g.title)}</span></h1>
        </div>
        <div className={`${x.dirIntro} ${x.fade}`} style={d(0.3)}>
          <p className={x.lead}>{pick(g.about)}</p>
          <a href="#contact" className={x.btn}>{t('Связаться', 'Get in touch')} <span className={x.arr}>→</span></a>
        </div>
      </section>
      <section className={x.wrap}>
        <p className={x.kpiNote} data-reveal="" style={{ margin: '0 0 18px' }}>{t('Продукты национальной железнодорожной компании. Қанат руководит их разработкой.', 'Products of Kazakhstan’s national railway. Kanat leads their engineering.')}</p>
        <div className={`${x.folioGrid} ${wide ? x.folioWide : ''}`} style={{ paddingBottom: 'clamp(40px, 5vw, 72px)' }}>
          {g.items.map((it, k) => (
            <div key={it.name.en} className={`${x.folioItem} ${it.stats ? x.folioStat : ''} ${it.wip ? x.folioWip : ''}`} data-reveal="" style={{ ...d(k * 0.05), ['--e1' as string]: g.palette[0], ['--e2' as string]: g.palette[1], ['--e3' as string]: g.palette[2] }}>
              {(it.kind || it.wip) && <span className={x.folioTags}>{it.kind && <span className={x.folioKind}>{pick(it.kind)}</span>}{it.wip && <span className={x.folioWipTag}>{t('В работе', 'In progress')}</span>}</span>}
              <b>{pick(it.name)}</b><p>{pick(it.text)}</p>
              {it.points && <ul className={x.folioPoints}>{it.points.map(pt => <li key={pt.en}>{pick(pt)}</li>)}</ul>}
              {it.stats && <div className={x.folioNums}>{it.stats.map(st => <span key={st.label.en}><strong><Icon name={st.icon} size={30} white /><CountUp value={st.value} locale={locale} /></strong><em>{pick(st.label)}</em></span>)}</div>}
            </div>
          ))}
        </div>
        <Link to={ROUTES.direction(next.id)} className={x.next}>
          <span className={x.mono}>{t('Следующее направление', 'Next direction')}</span>
          <span className={x.h2}>{pick(next.title)} →</span>
        </Link>
      </section>
      <ContactBlock />
      <StudioFooter />
    </div>
  );
}
