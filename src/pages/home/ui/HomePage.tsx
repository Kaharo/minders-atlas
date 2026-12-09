import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { DotField, useReveal } from '@/shared/ui/DotField';
import { ShardAssembly } from '@/shared/ui/ShardAssembly';
import { Icon, type IconName } from '@/shared/ui/icons';
import { ContactBlock, StudioFooter } from '@/widgets/lab';
import { ProductCards, DirectionCards } from '@/widgets/products';
import x from '@/shared/ui/studio.module.css';

const d = (s: number) => ({ ['--d' as string]: `${s}s` });

/** Главная minders lab: лендинг студии. Что делаем → работы → как работаем → команда → контакт. */
export function HomePage() {
  const { t, locale } = useLocale();
  const { hash } = useLocation();
  useReveal(locale);
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView(); }, [hash]);
  // Экран встаёт на место: одно движение колеса = один экран (только на больших экранах).
  const pageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const page = pageRef.current;
    const main = page?.closest('main');
    if (!page || !main) return;
    const mq = window.matchMedia('(min-width: 1101px) and (min-height: 800px) and (prefers-reduced-motion: no-preference)');
    let lockedUntil = 0;
    const onWheel = (e: WheelEvent) => {
      if (!mq.matches || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      e.preventDefault();
      const now = performance.now();
      if (now < lockedUntil || Math.abs(e.deltaY) < 4) return;
      const max = main.scrollHeight - main.clientHeight;
      const cur = main.scrollTop;
      const base = main.getBoundingClientRect().top - cur;
      const stops = [...page.children].map((c) => Math.min(Math.round(c.getBoundingClientRect().top - base), max));
      const next = e.deltaY > 0 ? stops.find((s) => s > cur + 8) : [...stops].reverse().find((s) => s < cur - 8);
      if (next === undefined) return;
      lockedUntil = now + 1000;
      main.scrollTo({ top: next, behavior: 'smooth' });
    };
    main.addEventListener('wheel', onWheel, { passive: false });
    return () => main.removeEventListener('wheel', onWheel);
  }, []);
  useEffect(() => { document.title = t('minders lab — прикладной ИИ для компаний', 'minders lab — applied AI for enterprise teams'); }, [t]);
  const title = locale === 'ru' ? ['Прикладной ИИ', 'для реальной', 'работы.'] : ['Applied AI', 'for real', 'work.'];
  const steps: [IconName, string, string][] = [
    ['process', t('Процесс', 'Workflow'), t('Разбираем, кто что делает и где ошибка дороже всего.', 'Map who does what and where a mistake costs most.')],
    ['prototype', t('Прототип', 'Prototype'), t('Одна задача, реальные данные, понятная метрика.', 'One task, real data, an explicit metric.')],
    ['evaluation', t('Оценка', 'Evaluation'), t('Измеряем и решаем: масштабировать или остановить.', 'Measure, then scale or stop.')]
  ];

  return (
    <div className={x.page} data-snap="" ref={pageRef}>
      <section className={`${x.hero} ${x.heroSolo} ${x.wrap}`}>
        <DotField className={x.field} />
        <div className={x.heroText}>
          <h1 lang={locale} className={`${x.mega} ${x.heroTitle} ${x.lines}`}>
            {title.map((line, i) => <span key={i}><span style={d(0.08 * i)} className={i ? x.grad : undefined}>{line}</span></span>)}
          </h1>
          <p className={`${x.lead} ${x.fade}`} style={d(0.5)}>{t('Проектируем, строим и проверяем ИИ-агентов и ИИ-продукты для корпоративных команд.', 'We design, build and evaluate AI agents and AI-native products for enterprise teams.')}</p>
          <div className={`${x.row} ${x.fade}`} style={d(0.7)}>
            <a href="#contact" className={x.btn}>{t('Связаться', 'Get in touch')} <span className={x.arr}>→</span></a>
            <a href="#services" className={x.btnLine}>{t('Узнать больше', 'Know more')}</a>
          </div>
        </div>
      </section>

      <section id="services" className={`${x.sec} ${x.wrap} ${x.screen}`} style={{ scrollMarginTop: 72 }}>
        <div className={x.secHead}>
          <h2 className={x.big} data-reveal="">{t('Наша экспертиза', 'Our expertise')}</h2>
          <p className={x.lead} data-reveal="" style={d(0.1)}>{t('Четыре направления: от помощника сотруднику до платформы для всей компании.', 'Four directions: from an assistant for one person to a platform for the whole company.')}</p>
        </div>
        <DirectionCards />
      </section>

      <section id="work" className={`${x.sec} ${x.dark}`} style={{ scrollMarginTop: 72 }}>
        <span className={x.darkOrb} aria-hidden="true" />
        <div className={x.wrap}>
          <div className={x.secHead}>
            <h2 className={x.big} data-reveal="">{t('Продукты', 'Products')}</h2>
            <p className={x.lead} data-reveal="" style={d(0.1)}>{t('Продукты и сообщество minders.', 'minders products and community.')}</p>
          </div>
          <ProductCards />
        </div>
      </section>

      <section id="approach" className={`${x.sec} ${x.wrap} ${x.screen}`}>
        <div className={x.secHead}>
          <h2 className={x.big} data-reveal="">{t('Как мы работаем', 'How we work')}</h2>
          <p className={x.lead} data-reveal="" style={d(0.1)}>{t('Сначала процесс, потом модель.', 'Workflow first, then the model.')}</p>
        </div>
        <div className={x.steps}>
          {steps.map(([ic, k, v], i) => (
            <div key={k} className={x.step} data-reveal="" style={d(i * 0.1)}>
              <span className={x.stepNo}>{String(i + 1).padStart(2, '0')}</span>
              <span className={x.row} style={{ gap: 12 }}><Icon name={ic} size={26} /><span className={x.h3}>{k}</span></span>
              <p className={x.body}>{v}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="team" className={`${x.sec} ${x.wrap} ${x.screen}`}>
        <div className={x.founder}>
          <Link to={ROUTES.kanat} className={x.portraitBox} data-reveal="" aria-label={t('Профиль Қаната', 'Kanat’s profile')}>
            <ShardAssembly src="/people/kanat-bazaraly.jpg" alt={t('Қанат Базаралы', 'Kanat Bazaraly')} cols={10} rows={12} />
          </Link>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <h2 className={x.big} data-reveal="">{t('Команда', 'Team')}</h2>
            <p className={x.lead} data-reveal="">{t('Небольшая команда: продукт, дизайн и инженерия. Основатель — Қанат Базаралы, прикладной ИИ и руководство продуктом.', 'A small team across product, design and engineering, led by founder Kanat Bazaraly: applied AI engineering and product leadership.')}</p>
            <div className={x.row}>
              <Link to={ROUTES.kanat} className={x.btn}>{t('Профиль и резюме', 'Profile & CV')} <span className={x.arr}>→</span></Link>
              <Link to={ROUTES.about} className={x.btnLine}>{t('О студии', 'About')}</Link>
            </div>
          </div>
        </div>
      </section>

      <ContactBlock />
      <StudioFooter />
    </div>
  );
}
