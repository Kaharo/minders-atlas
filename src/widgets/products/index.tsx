import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { Mosaic, PALETTE } from '@/shared/ui/Mosaic';
import { Icon } from '@/shared/ui/icons';
import { DIRECTIONS, TOTALS } from '@/entities/lab/portfolio';
import { CountUp } from '@/shared/ui/CountUp';
import { openAtlas } from '@/widgets/atlas-window';
import x from '@/shared/ui/studio.module.css';

const d = (s: number) => ({ ['--d' as string]: `${s}s` });
// Окантовка карточки в цветах её картинки.
const edge = (id: string) => { const c = PALETTE[id] ?? PALETTE.lab; return { ['--e1' as string]: c[0], ['--e2' as string]: c[2], ['--e3' as string]: c[c.length - 1] }; };

/** Три карточки: Atlas открывается в окне поверх сайта, Learning ведёт на страницу курса, Community — на minders.kz. */
export function ProductCards() {
  const { t } = useLocale();
  const items: { id: 'atlas' | 'learning' | 'community'; title: string; text: string; cta: string }[] = [
    { id: 'atlas', title: 'Atlas', text: t('Интерактивная карта ИИ-систем: термины, инциденты, рейтинги моделей и ежедневный Пульс.', 'An interactive map of AI systems: terms, incidents, model rankings and a daily Pulse.'), cta: t('Открыть', 'Open') },
    { id: 'learning', title: 'Learning', text: t('Обучение руководителей один на один: от основ ИИ до своего плана внедрения.', 'One-to-one AI programme for leaders: from the basics to a rollout plan of their own.'), cta: t('Программа', 'Curriculum') },
    { id: 'community', title: 'Community', text: t('Сообщество minders astana: встречи и разборы ИИ в Астане.', 'minders astana: meetups and hands-on AI sessions in Astana.'), cta: 'minders.kz' }
  ];
  return (
    <div className={`${x.products} ${x.products3}`}>
      {items.map((p, i) => {
        const inner: ReactNode = <>
          <Mosaic id={p.id} icon={p.id} name={p.id} className={x.productMosaic} />
          <div className={x.productBody}>
            <h3 className={x.h3}>{p.title}</h3>
            <p className={x.body}>{p.text}</p>
            <span className={x.ulink}>{p.cta} {p.id === 'community' ? '↗' : '→'}</span>
          </div>
        </>;
        const props = { className: x.product, 'data-reveal': '', style: { ...d(i * 0.1), ...edge(p.id) } };
        if (p.id === 'atlas') return <a key={p.id} href={ROUTES.request} onClick={e => { e.preventDefault(); openAtlas(); }} {...props}>{inner}</a>;
        if (p.id === 'community') return <a key={p.id} href="https://minders.kz" target="_blank" rel="noopener" {...props}>{inner}</a>;
        return <Link key={p.id} to={ROUTES.program('ai-literacy')} {...props}>{inner}</Link>;
      })}
    </div>
  );
}

const plural = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? 'продукт' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'продукта' : 'продуктов');

/** Четыре направления: карточка ведёт на страницу направления. Примеры продуктов и их число. */
export function DirectionCards() {
  const { pick, t } = useLocale();
  return (
    <div className={x.cards4}>
      {DIRECTIONS.map((g, i) => (
        <Link key={g.id} to={ROUTES.direction(g.id)} className={`${x.svc} ${x.dir}`} data-reveal="" style={{ ...d(i * 0.07), ['--e1' as string]: g.palette[0], ['--e2' as string]: g.palette[1], ['--e3' as string]: g.palette[2] }}>
          <span className={x.dirFill} aria-hidden="true" />
          <span className={x.dirNo} aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
          <span className={x.dirIcon}><Icon name={g.icon} size={38} white /></span>
          <span className={x.dirText}>
            <h3 className={x.h3}>{pick(g.title)}</h3>
            <p className={x.body}>{pick(g.line)}</p>
            <span className={x.dirChips}>{g.items.slice(0, 3).map(it => <span key={it.name.en}>{pick(it.name)}</span>)}</span>
          </span>
          <span className={x.dirFoot}>
            <span className={x.dirCount}><b>{g.items.length}</b> {t(plural(g.items.length), g.items.length === 1 ? 'product' : 'products')}</span>
            <span className={x.dirGo}>{t('Подробнее', 'More')} <i>→</i></span>
          </span>
        </Link>
      ))}
    </div>
  );
}

/** Сводные цифры: компактная строка для главной. */
export function TotalsRow() {
  const { pick, locale, t } = useLocale();
  return (
    <div className={x.totals} data-reveal="" style={d(0.1)}>
      <div className={x.totalsRow}>
        {TOTALS.map(s => (
          <span key={s.label.en} className={x.total}>
            <span className={x.totalNum}><Icon name={s.icon} size={22} /><span className={x.grad}><CountUp value={s.value} locale={locale} /></span></span>
            <span className={x.totalLabel}>{pick(s.label)}</span>
          </span>
        ))}
      </div>
      <p className={x.kpiNote} style={{ margin: 0 }}>{t('ИИ-сервисы национальной железнодорожной компании, разработкой которых руководит Қанат.', 'AI services of Kazakhstan’s national railway, built under Kanat’s leadership.')}</p>
    </div>
  );
}
