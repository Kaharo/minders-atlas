import { useEffect } from 'react';
import { useLocale } from '@/shared/i18n';
import { useReveal } from '@/shared/ui/DotField';
import { ProductCards, DirectionCards } from '@/widgets/products';
import { ContactBlock, StudioFooter } from '@/widgets/lab';
import { Icon } from '@/shared/ui/icons';
import { CountUp } from '@/shared/ui/CountUp';
import { TOTALS } from '@/entities/lab/portfolio';
import x from '@/shared/ui/studio.module.css';

const d = (s: number) => ({ ['--d' as string]: `${s}s` });

/** Продукты: четыре направления и свои продукты (Atlas, Learning, Community). */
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
        <p className={`${x.lead} ${x.fade}`}>{t('Четыре направления: ассистенты, эксперты, агенты и платформы.', 'Four directions: assistants, experts, agents and platforms.')}</p>
      </section>
      <section className={x.wrap} style={{ paddingBottom: 'clamp(40px, 5vw, 72px)' }}><DirectionCards /></section>
      <section className={x.wrap} style={{ paddingBottom: 'clamp(56px, 8vw, 120px)' }}>
        <div className={x.kpis}>
          {TOTALS.map((s, i) => (
            <div key={s.label.en} className={x.kpi} data-reveal="" style={d(i * 0.1)}>
              <span className={x.kpiIcon}><Icon name={s.icon} size={26} /></span>
              <span className={`${x.kpiNum} ${x.grad}`}><CountUp value={s.value} locale={locale} /></span>
              <span className={x.kpiLabel}>{pick(s.label)}</span>
            </div>
          ))}
        </div>
        <p className={x.kpiNote} data-reveal="">{t('ИИ-сервисы национальной железнодорожной компании, разработкой которых руководит Қанат. Июнь – ноябрь 2026.', 'AI services of Kazakhstan’s national railway, built under Kanat’s leadership. June – November 2026.')}</p>
      </section>
      <section className={`${x.sec} ${x.dark}`}>
        <span className={x.darkOrb} aria-hidden="true" />
        <div className={x.wrap}>
          <div className={x.secHead}><h2 className={x.big} data-reveal="">minders</h2><p className={x.lead} data-reveal="" style={d(0.1)}>{t('Свои продукты и сообщество.', 'Our own products and community.')}</p></div>
          <ProductCards />
        </div>
      </section>
      <ContactBlock />
      <StudioFooter />
    </div>
  );
}
