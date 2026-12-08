import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { DotField, useReveal } from '@/shared/ui/DotField';
import { ShardAssembly } from '@/shared/ui/ShardAssembly';
import { WORK } from '@/entities/lab';
import { WorkList, ResourceList, ContactBlock, StudioFooter } from '@/widgets/lab';
import x from '@/shared/ui/studio.module.css';

const d = (s: number) => ({ ['--d' as string]: `${s}s` });

/** Главная minders lab: студия прикладного ИИ. Первый экран, работы, подход, основатель, материалы, сообщество, контакт. */
export function HomePage() {
  const { t, locale } = useLocale();
  const { hash } = useLocation();
  useReveal(locale);
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView(); }, [hash]);
  useEffect(() => { document.title = t('minders lab — студия прикладного ИИ', 'minders lab — applied AI engineering studio'); }, [t]);

  const title = locale === 'ru' ? [['Прикладной ИИ'], ['для реальной'], ['работы.']] : [['Applied AI'], ['for real'], ['work.']];
  const gradFrom = 1;
  const caps = [t('Корпоративные агенты', 'Enterprise agents'), t('ИИ-нативные продукты', 'AI-native products'), t('Локальный инференс', 'Locally hosted inference'), t('Работа с документами', 'Document workflows'), t('Оценка качества', 'Evaluation'), t('Обучение руководителей', 'Leadership training')];
  const steps = [
    [t('Процесс', 'Workflow'), t('Кто, что и в какой момент делает. Где ошибка стоит дороже всего.', 'Who does what, and when. Where a mistake costs the most.')],
    [t('Узкий прототип', 'Narrow prototype'), t('Одна задача, реальные документы и пользователи, явная метрика.', 'One task, real documents and users, an explicit metric.')],
    [t('Оценка', 'Evaluation'), t('Тестовый набор, проверка качества и решение: улучшать, масштабировать или остановить.', 'A test set, quality checks and a decision: improve, scale or stop.')]
  ];

  return (
    <div className={x.page}>
      <section className={`${x.hero} ${x.wrap}`}>
        <DotField className={x.field} />
        <div className={`${x.heroTop} ${x.fade}`} style={d(0.1)}>
          <span className={x.mono}>minders lab — AI engineering studio</span>
          <span className={x.mono}>{t('Астана · RU / EN', 'Astana · EN / RU')}</span>
        </div>
        <h1 lang={locale} className={`${x.mega} ${x.heroTitle} ${x.lines}`}>
          {title.map((line, i) => (
            <span key={i}><span style={d(0.08 * i)} className={i >= gradFrom ? x.grad : undefined}>{line.join('')}</span></span>
          ))}
        </h1>
        <div className={x.heroBottom}>
          <div className={x.fade} style={{ ...d(0.7), display: 'flex', flexDirection: 'column', gap: 28 }}>
            <p className={x.lead}>{t('Студия ИИ-инженерии из Астаны. Корпоративные агенты, ИИ-продукты и локальные модели, от процесса до работающей системы.', 'An AI engineering studio from Astana. Enterprise agents, AI-native products and locally hosted models, from workflow to working system.')}</p>
            <div className={x.row}>
              <a href="#work" className={x.btn}>{t('Избранные работы', 'View selected work')} <span className={x.arr}>↓</span></a>
              <Link to={ROUTES.kanat} className={x.btnLine}>{t('О Қанате', 'About Kanat')}</Link>
            </div>
          </div>
        </div>
      </section>

      <div className={x.ticker} aria-hidden="true">
        {[0, 1].map(k => <div key={k} className={x.tickerTrack}>{caps.map(c => <span key={c}>{c}<i /></span>)}</div>)}
      </div>

      <section id="work" className={`${x.sec} ${x.dark}`} style={{ scrollMarginTop: 72, marginTop: 'clamp(48px, 7vw, 104px)' }}>
        <span className={x.darkOrb} aria-hidden="true" />
        <span className={x.bigCount} aria-hidden="true">{String(WORK.length).padStart(2, '0')}</span>
        <div className={x.wrap}>
          <div className={x.workGrid}>
            <aside className={x.workAside}>
              <span className={x.mono}>(01) {t('работы', 'work')}</span>
              <h2 className={x.big} data-reveal="">{t('Избранные работы', 'Selected work')}</h2>
              <ShardAssembly className={x.shard} tone="dark" cols={8} rows={10} track="section" />
              <span className={x.shardCap}>{t('Отдельные задачи складываются в одну систему', 'Separate pieces assemble into one system')}</span>
            </aside>
            <WorkList />
          </div>
        </div>
      </section>

      <section id="approach" className={`${x.sec} ${x.wrap}`} style={{ scrollMarginTop: 72 }}>
        <div className={x.secHead}>
          <span className={x.mono}>(02) {t('подход', 'approach')}</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <h2 className={x.big} data-reveal="">{t('Сначала процесс. ', 'Workflow first. ')}<span className={x.grad}>{t('Потом модель.', 'Then the model.')}</span></h2>
            <p className={x.lead} data-reveal="" style={d(0.1)}>{t('Мы небольшая команда на стыке продукта, дизайна и инженерии: фронтенд и бэкенд, UX/UI и прикладной ИИ. Сначала договариваемся, какой результат считать полезным, затем строим узкий прототип и по оценкам решаем, что улучшить перед запуском.', 'We’re a small team working across product, design and engineering: frontend and backend, UX/UI and applied AI. We agree on what a useful result looks like, build a narrow prototype and let evaluation decide what to improve before rollout.')}</p>
          </div>
        </div>
        <div className={x.steps}>
          {steps.map(([k, v], i) => (
            <div key={k} className={x.step} data-reveal="" style={d(i * 0.1)}>
              <span className={x.stepNo}>{String(i + 1).padStart(2, '0')}</span>
              <h3 className={x.h3}>{k}</h3>
              <p className={x.body}>{v}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="founder" className={`${x.sec} ${x.wrap}`} style={{ scrollMarginTop: 72, paddingTop: 0 }}>
        <div className={x.founder}>
          <div className={x.portraitBox} data-reveal="">
            <ShardAssembly src="/people/kanat-bazaraly.jpg" alt={t('Қанат Базаралы', 'Kanat Bazaraly')} cols={10} rows={12} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            <span className={x.mono}>(03) {t('основатель', 'founder')}</span>
            <h2 className={x.big} data-reveal="">{t('Қанат Базаралы', 'Kanat Bazaraly')}</h2>
            <span className={x.mono} style={{ color: 'var(--fg)' }}>Applied AI Engineering & Product Leadership</span>
            <p className={x.lead} data-reveal="">{t('Руководит прикладными ИИ-инициативами в национальной железнодорожной компании Казахстана: доводит корпоративные продукты от проектирования процесса до работающего софта и ведёт команду разработки.', 'Leads applied AI initiatives at Kazakhstan’s national railway, taking enterprise products from workflow design to working software and leading the engineering team.')}</p>
            <div className={x.stats} data-reveal="">
              <div className={x.stat}><b>{t('с 2012', 'Since 2012')}</b><span>{t('в разработке ПО и цифровом госсекторе', 'in software engineering and digital government')}</span></div>
              <div className={x.stat}><b>{t('ЮНЕСКО', 'UNESCO')}</b><span>{t('национальный консультант, оценка готовности к ИИ', 'national consultant, AI Readiness Assessment')}</span></div>
              <div className={x.stat}><b>MBA · Fulbright</b><span>Bentley University</span></div>
            </div>
            <Link to={ROUTES.kanat} className={x.ulink} style={{ alignSelf: 'flex-start' }}>{t('Профиль и опыт', 'Profile and experience')} →</Link>
          </div>
        </div>
      </section>

      <section id="learning" className={`${x.sec} ${x.wrap}`} style={{ scrollMarginTop: 72, paddingTop: 0 }}>
        <div className={x.secHead}>
          <span className={x.mono}>(04) {t('материалы', 'resources')}</span>
          <div className={x.row} style={{ justifyContent: 'space-between', alignItems: 'flex-end', gap: 20 }}>
            <h2 className={x.big} data-reveal="">{t('Обучение и материалы', 'Learning and resources')}</h2>
            <Link to={ROUTES.learning} className={x.ulink}>{t('Все программы', 'All programmes')} →</Link>
          </div>
        </div>
        <ResourceList />
      </section>

      <section className={x.wrap}>
        <div className={x.split}>
          <div><span className={x.mono}>{t('сообщество', 'community')}</span></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <h2 className={x.h2} data-reveal="">minders astana</h2>
            <p className={x.lead} data-reveal="">{t('Сообщество в Астане для тех, кто проектирует и внедряет ИИ-системы. Встречи, разборы и открытый инженерный атлас.', 'A community in Astana for people who design and ship AI systems. Meetups, deep dives and an open engineering atlas.')}</p>
            <div className={x.row} style={{ gap: 28 }}>
              <a href="https://minders.kz" target="_blank" rel="noopener" className={x.ulink}>minders.kz ↗</a>
              <Link to={ROUTES.request} className={x.ulink}>{t('Инженерный атлас', 'Engineering atlas')} →</Link>
            </div>
          </div>
        </div>
      </section>

      <ContactBlock />
      <StudioFooter />
    </div>
  );
}
