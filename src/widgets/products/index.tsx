import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { Mosaic, PALETTE } from '@/shared/ui/Mosaic';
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
    { id: 'learning', title: 'Learning', text: t('Обучение руководителей один на один: от основ ИИ до своего плана внедрения.', 'One-to-one AI programme for leaders: from the basics to a rollout plan of their own.'), cta: t('О курсе', 'The course') },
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
