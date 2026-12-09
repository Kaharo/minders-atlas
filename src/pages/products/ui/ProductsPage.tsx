import { useEffect } from 'react';
import { useLocale } from '@/shared/i18n';
import { useReveal } from '@/shared/ui/DotField';
import { ProductCards, DirectionCards } from '@/widgets/products';
import { ContactBlock, StudioFooter } from '@/widgets/lab';
import x from '@/shared/ui/studio.module.css';

const d = (s: number) => ({ ['--d' as string]: `${s}s` });

/** Продукты: четыре направления и свои продукты (Atlas, Learning, Community). */
export function ProductsPage() {
  const { t, locale } = useLocale();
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
      <section className={x.wrap} style={{ paddingBottom: 'clamp(56px, 8vw, 120px)' }}><DirectionCards /></section>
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
