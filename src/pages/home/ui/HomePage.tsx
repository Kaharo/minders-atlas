import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { useReveal } from '@/shared/ui/DotField';
import { ShardAssembly } from '@/shared/ui/ShardAssembly';
import { ShardWord } from '@/shared/ui/ShardWord';
import { Icon, type IconName } from '@/shared/ui/icons';
import { ContactBlock, StudioFooter } from '@/widgets/lab';
import x from '@/shared/ui/studio.module.css';

const d = (s: number) => ({ ['--d' as string]: `${s}s` });

/** Главная minders lab: продающая страница студии. Заголовок, короткий текст, максимум пара однословных подсказок на блок. */
export function HomePage() {
  const { t, locale } = useLocale();
  const { hash } = useLocation();
  useReveal(locale);
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView(); }, [hash]);
  useEffect(() => { document.title = t('minders lab — прикладной ИИ', 'minders lab — applied AI'); }, [t]);

  const title = locale === 'ru' ? ['Прикладной ИИ', 'для реальной', 'работы.'] : ['Applied AI', 'for real', 'work.'];
  const products: { id: string; icon: IconName; word: string; line: string; to: string; cta: string }[] = [
    { id: 'atlas', icon: 'atlas', word: 'atlas', line: t('Инженерная карта ИИ.', 'The engineering map of AI.'), to: ROUTES.request, cta: t('Открыть', 'Open') },
    { id: 'learning', icon: 'learning', word: 'learning', line: t('ИИ для руководителей. Один на один.', 'AI for leaders. One to one.'), to: ROUTES.learning, cta: t('Программа', 'Programme') }
  ];
  const build: [IconName, string][] = [
    ['agents', t('Агенты', 'Agents')], ['documents', t('Документы', 'Documents')],
    ['models', t('Локальные модели', 'Local models')], ['learning', t('Обучение', 'Training')]
  ];
  const steps: [IconName, string][] = [['process', t('Процесс', 'Workflow')], ['prototype', t('Прототип', 'Prototype')], ['evaluation', t('Оценка', 'Evaluation')]];
  const caps = build.map(([, w]) => w).concat([t('Продукты', 'Products'), t('Оценка', 'Evaluation')]);

  return (
    <div className={x.page}>
      <section className={`${x.hero} ${x.wrap}`}>
        <h1 lang={locale} className={`${x.mega} ${x.heroTitle} ${x.lines}`}>
          {title.map((line, i) => <span key={i}><span style={d(0.08 * i)} className={i ? x.grad : undefined}>{line}</span></span>)}
        </h1>
        <ShardWord className={x.heroShards} items={[{ word: 'atlas', icon: 'atlas' }, { word: 'learning', icon: 'learning' }, { word: 'lab', icon: 'lab' }]} label="minders atlas, minders learning, minders lab" />
        <div className={`${x.heroBottom} ${x.fade}`} style={d(0.6)}>
          <p className={x.lead}>{t('Студия ИИ-инженерии из Астаны.', 'AI engineering studio from Astana.')}</p>
          <div className={x.row}>
            <a href="#products" className={x.btn}>{t('Продукты', 'Products')} <span className={x.arr}>↓</span></a>
            <a href="#contact" className={x.btnLine}>{t('Связаться', 'Contact')}</a>
          </div>
        </div>
      </section>

      <div className={x.ticker} aria-hidden="true">
        {[0, 1].map(k => <div key={k} className={x.tickerTrack}>{caps.map(c => <span key={c}>{c}<i /></span>)}</div>)}
      </div>

      <section id="products" className={`${x.sec} ${x.dark}`} style={{ scrollMarginTop: 72, marginTop: 'clamp(48px, 7vw, 104px)' }}>
        <span className={x.darkOrb} aria-hidden="true" />
        <div className={x.wrap}>
          <h2 className={x.big} data-reveal="" style={{ marginBottom: 'clamp(36px, 5vw, 72px)' }}>{t('Продукты', 'Products')}</h2>
          <div className={x.products}>
            {products.map((p, i) => (
              <Link key={p.id} to={p.to} className={x.product} data-reveal="" style={d(i * 0.1)}>
                <ShardWord className={x.productShards} items={[{ word: p.word, icon: p.icon }]} label={`minders ${p.word}`} />
                <div className={x.productFoot}>
                  <span className={x.productLine}>{p.line}</span>
                  <span className={x.ulink}>{p.cta} →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className={`${x.sec} ${x.wrap}`}>
        <div className={x.secHead}>
          <h2 className={x.big} data-reveal="">{t('Что строим', 'What we build')}</h2>
          <p className={x.lead} data-reveal="" style={d(0.1)}>{t('От рабочего процесса до системы, которой пользуются каждый день.', 'From the workflow to a system people use every day.')}</p>
        </div>
        <div className={x.iconGrid}>
          {build.map(([ic, w], i) => <div key={w} className={x.iconItem} data-reveal="" style={d(i * 0.07)}><Icon name={ic} size={44} /><span className={x.h3}>{w}</span></div>)}
        </div>
      </section>

      <section className={`${x.sec} ${x.wrap}`} style={{ paddingTop: 0 }}>
        <h2 className={x.big} data-reveal="" style={{ marginBottom: 'clamp(32px, 4vw, 56px)' }}>{t('Сначала процесс. ', 'Workflow first. ')}<span className={x.grad}>{t('Потом модель.', 'Then the model.')}</span></h2>
        <div className={x.steps}>
          {steps.map(([ic, k], i) => (
            <div key={k} className={x.step} data-reveal="" style={d(i * 0.1)}>
              <span className={x.stepNo}>{String(i + 1).padStart(2, '0')}</span>
              <span className={x.row} style={{ gap: 12 }}><Icon name={ic} size={26} /><span className={x.h3}>{k}</span></span>
            </div>
          ))}
        </div>
      </section>

      <section id="founder" className={`${x.sec} ${x.wrap}`} style={{ scrollMarginTop: 72, paddingTop: 0 }}>
        <div className={x.founder}>
          <Link to={ROUTES.kanat} className={x.portraitBox} data-reveal="" aria-label={t('Профиль Қаната', 'Kanat’s profile')}>
            <ShardAssembly src="/people/kanat-bazaraly.jpg" alt={t('Қанат Базаралы', 'Kanat Bazaraly')} cols={10} rows={12} />
          </Link>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <span className={x.mono}>{t('основатель', 'founder')}</span>
            <h2 className={x.big} data-reveal="">{t('Қанат Базаралы', 'Kanat Bazaraly')}</h2>
            <p className={x.lead} data-reveal="">Applied AI Engineering & Product Leadership</p>
            <Link to={ROUTES.kanat} className={x.btnLine} style={{ alignSelf: 'flex-start' }}>{t('Профиль', 'Profile')} →</Link>
          </div>
        </div>
      </section>

      <ContactBlock />
      <StudioFooter />
    </div>
  );
}
