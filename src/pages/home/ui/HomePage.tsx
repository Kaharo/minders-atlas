import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { useReveal } from '@/shared/ui/DotField';
import { ShardAssembly } from '@/shared/ui/ShardAssembly';
import { Mosaic, PALETTE } from '@/shared/ui/Mosaic';
import { Icon, type IconName } from '@/shared/ui/icons';
import { ContactBlock, StudioFooter } from '@/widgets/lab';
import x from '@/shared/ui/studio.module.css';

const d = (s: number) => ({ ['--d' as string]: `${s}s` });
// Окантовка карточки в цветах её картинки.
const edge = (id: string) => { const c = PALETTE[id] ?? PALETTE.lab; return { ['--e1' as string]: c[0], ['--e2' as string]: c[2], ['--e3' as string]: c[c.length - 1] }; };
const HERO: { id: string; icon: IconName; name: string }[] = [
  { id: 'atlas', icon: 'atlas', name: 'atlas' }, { id: 'learning', icon: 'learning', name: 'learning' }, { id: 'lab', icon: 'lab', name: 'lab' }
];

/** Главная minders lab: лендинг студии. Что делаем → работы → как работаем → команда → контакт. */
export function HomePage() {
  const { t, locale } = useLocale();
  const { hash } = useLocation();
  useReveal(locale);
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView(); }, [hash]);
  useEffect(() => { document.title = t('minders lab — прикладной ИИ для компаний', 'minders lab — applied AI for enterprise teams'); }, [t]);
  // Первый экран: картинка собирается заново для каждого продукта.
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setN(v => v + 1), 5600);
    return () => window.clearInterval(id);
  }, []);
  const hero = HERO[n % HERO.length];

  const title = locale === 'ru' ? ['Прикладной ИИ', 'для реальной', 'работы.'] : ['Applied AI', 'for real', 'work.'];
  const services: [IconName, string, string][] = [
    ['agents', t('ИИ-агенты и ассистенты', 'AI agents & assistants'), t('Под конкретный рабочий процесс компании.', 'Built around a specific internal workflow.')],
    ['documents', t('Автоматизация документов', 'Document automation'), t('Распознавание, проверка и подготовка документов по источникам.', 'Recognition, checks and drafting grounded in sources.')],
    ['models', t('Локальные модели', 'Private AI'), t('Модели внутри вашего периметра, под каждую задачу.', 'Models inside your perimeter, chosen per task.')],
    ['learning', t('Обучение руководителей', 'AI for leaders'), t('Индивидуальная программа с вашим планом внедрения.', 'A one-to-one programme ending in your own AI plan.')]
  ];
  const steps: [IconName, string, string][] = [
    ['process', t('Процесс', 'Workflow'), t('Разбираем, кто что делает и где ошибка дороже всего.', 'Map who does what and where a mistake costs most.')],
    ['prototype', t('Прототип', 'Prototype'), t('Одна задача, реальные данные, понятная метрика.', 'One task, real data, an explicit metric.')],
    ['evaluation', t('Оценка', 'Evaluation'), t('Измеряем и решаем: масштабировать или остановить.', 'Measure, then scale or stop.')]
  ];
  const products: { id: 'atlas' | 'learning' | 'community'; title: string; text: string; cta: string; to: string; ext?: boolean }[] = [
    { id: 'atlas', title: 'Atlas', text: t('Интерактивная карта ИИ-систем: термины, инциденты, рейтинги моделей и ежедневный Пульс.', 'An interactive map of AI systems: terms, incidents, model rankings and a daily Pulse.'), cta: t('Подробнее', 'Explore'), to: ROUTES.work('atlas') },
    { id: 'learning', title: 'Learning', text: t('Обучение руководителей один на один: от основ ИИ до своего плана внедрения.', 'One-to-one AI programme for leaders: from the basics to a rollout plan of their own.'), cta: t('Подробнее', 'Explore'), to: ROUTES.work('ai-literacy') },
    { id: 'community', title: 'Community', text: t('Сообщество minders astana: встречи и разборы ИИ в Астане.', 'minders astana: meetups and hands-on AI sessions in Astana.'), cta: 'minders.kz', to: 'https://minders.kz', ext: true }
  ];

  return (
    <div className={x.page}>
      <section className={`${x.hero} ${x.wrap}`}>
        <div className={x.heroText}>
          <h1 lang={locale} className={`${x.mega} ${x.heroTitle} ${x.lines}`}>
            {title.map((line, i) => <span key={i}><span style={d(0.08 * i)} className={i ? x.grad : undefined}>{line}</span></span>)}
          </h1>
          <p className={`${x.lead} ${x.fade}`} style={d(0.5)}>{t('Проектируем, строим и проверяем ИИ-агентов и ИИ-продукты для корпоративных команд.', 'We design, build and evaluate AI agents and AI-native products for enterprise teams.')}</p>
          <div className={`${x.row} ${x.fade}`} style={d(0.7)}>
            <a href="#contact" className={x.btn}>{t('Обсудить проект', 'Start a project')} <span className={x.arr}>→</span></a>
            <a href="#work" className={x.btnLine}>{t('Наши работы', 'Our work')}</a>
          </div>
        </div>
        <Mosaic className={x.heroMosaic} id={hero.id} icon={hero.icon} name={`minders ${hero.name}`} replay={n} auto big />
      </section>

      <section id="services" className={`${x.sec} ${x.wrap}`} style={{ scrollMarginTop: 72 }}>
        <div className={x.secHead}>
          <h2 className={x.big} data-reveal="">{t('Что мы делаем', 'What we do')}</h2>
          <p className={x.lead} data-reveal="" style={d(0.1)}>{t('От одного рабочего процесса до системы, которой пользуются каждый день.', 'From one workflow to a system people use every day.')}</p>
        </div>
        <div className={x.cards4}>
          {services.map(([ic, k, v], i) => (
            <div key={k} className={x.svc} data-reveal="" style={d(i * 0.07)}>
              <Icon name={ic} size={40} />
              <h3 className={x.h3}>{k}</h3>
              <p className={x.body}>{v}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="work" className={`${x.sec} ${x.dark}`} style={{ scrollMarginTop: 72 }}>
        <span className={x.darkOrb} aria-hidden="true" />
        <div className={x.wrap}>
          <div className={x.secHead}>
            <h2 className={x.big} data-reveal="">{t('Продукты', 'Products')}</h2>
            <p className={x.lead} data-reveal="" style={d(0.1)}>{t('Продукты и сообщество minders.', 'minders products and community.')}</p>
          </div>
          <div className={`${x.products} ${x.products3}`}>
            {products.map((p, i) => {
              const inner = <>
                <Mosaic id={p.id} icon={p.id} name={p.id} className={x.productMosaic} />
                <div className={x.productBody}>
                  <h3 className={x.h3}>{p.title}</h3>
                  <p className={x.body}>{p.text}</p>
                  <span className={x.ulink}>{p.cta} {p.ext ? '↗' : '→'}</span>
                </div>
              </>;
              return p.ext
                ? <a key={p.id} href={p.to} target="_blank" rel="noopener" className={x.product} data-reveal="" style={{ ...d(i * 0.1), ...edge(p.id) }}>{inner}</a>
                : <Link key={p.id} to={p.to} className={x.product} data-reveal="" style={{ ...d(i * 0.1), ...edge(p.id) }}>{inner}</Link>;
            })}
          </div>
        </div>
      </section>

      <section id="approach" className={`${x.sec} ${x.wrap}`}>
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

      <section id="team" className={`${x.sec} ${x.wrap}`} style={{ paddingTop: 0 }}>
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
