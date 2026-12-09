import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { useReveal } from '@/shared/ui/DotField';
import { Icon } from '@/shared/ui/icons';
import { PORTFOLIO } from '@/entities/lab/portfolio';
import { ProductCards } from '@/widgets/products';
import { ContactBlock, StudioFooter } from '@/widgets/lab';
import x from '@/shared/ui/studio.module.css';

const d = (s: number) => ({ ['--d' as string]: `${s}s` });

/** Продукты: свои (Atlas, Learning, Community) и корпоративные ИИ-продукты из опыта основателя. */
export function ProductsPage() {
  const { t, pick, locale } = useLocale();
  useReveal(locale);
  useEffect(() => { document.title = t('Продукты — minders lab', 'Products — minders lab'); }, [t]);
  return (
    <div className={x.page}>
      <section className={`${x.wrap} ${x.pageHero}`}>
        <h1 className={`${x.mega} ${x.lines}`}>
          <span><span>{t('Продукты,', 'Products')}</span></span>
          <span><span className={x.grad} style={d(0.08)}>{t('которые работают.', 'that work.')}</span></span>
        </h1>
        <p className={`${x.lead} ${x.fade}`}>{t('Свои продукты студии и корпоративные ИИ-системы, которые построены под руководством основателя.', 'The studio’s own products and the enterprise AI systems built under its founder’s lead.')}</p>
      </section>

      <section className={`${x.sec} ${x.dark}`} style={{ paddingTop: 'clamp(40px, 5vw, 72px)' }}>
        <span className={x.darkOrb} aria-hidden="true" />
        <div className={x.wrap}><ProductCards /></div>
      </section>

      <section className={`${x.sec} ${x.wrap}`}>
        <div className={x.secHead}>
          <h2 className={x.big} data-reveal="">{t('Корпоративный ИИ', 'Enterprise AI')}</h2>
          <p className={x.lead} data-reveal="" style={d(0.1)}>{t('Портфель ИИ-продуктов национальной железнодорожной компании. Қанат руководит их разработкой.', 'The AI product portfolio of Kazakhstan’s national railway. Kanat leads its engineering.')} <Link to={ROUTES.kanat} className={x.ulink}>{t('Профиль', 'Profile')} →</Link></p>
        </div>
        <div className={x.folio}>
          {PORTFOLIO.map(g => (
            <div key={g.id} className={x.folioGroup} data-reveal="">
              <div className={x.folioHead}><Icon name={g.icon} size={30} /><h3 className={x.h3}>{pick(g.title)}</h3><span className={x.folioCount}>{String(g.items.length).padStart(2, '0')}</span></div>
              <div className={x.folioGrid}>
                {g.items.map(it => <div key={it.name.en} className={x.folioItem}><b>{pick(it.name)}</b><p>{pick(it.text)}</p></div>)}
              </div>
            </div>
          ))}
        </div>
      </section>

      <ContactBlock />
      <StudioFooter />
    </div>
  );
}
