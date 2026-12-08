import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { useReveal } from '@/shared/ui/DotField';
import { ShardAssembly } from '@/shared/ui/ShardAssembly';
import { WorkList, LINKEDIN, StudioFooter } from '@/widgets/lab';
import x from '@/shared/ui/studio.module.css';

/** Канонический профиль Қаната. Справка — от третьего лица. */
export function KanatPage() {
  const { t, locale } = useLocale();
  useReveal(locale);
  useEffect(() => { document.title = t('Қанат Базаралы · minders lab', 'Kanat Bazaraly · minders lab'); }, [t]);
  const focus = [
    [t('Корпоративные ассистенты', 'Enterprise assistants'), t('Помощники под конкретные внутренние сценарии и лёгкие рабочие приложения.', 'Assistants for specific internal workflows and lightweight work apps.')],
    [t('Работа с документами', 'Document workflows'), t('Проверка, сверка, перевод и подготовка документов с опорой на источник.', 'Checking, reconciling, translating and drafting documents grounded in sources.')],
    [t('Локальный инференс', 'Locally hosted inference'), t('Модели внутри периметра компании и выбор модели по сложности запроса.', 'Models inside the company perimeter and choosing a model by request complexity.')],
    [t('Поддержка решений', 'Decision support'), t('Аналитика и экспертные ассистенты для промышленных и управленческих решений.', 'Analytics and expert assistants for industrial and management decisions.')]
  ];
  const career: [string, string, string][] = [
    [t('сейчас', 'current'), t('Казахстан темир жолы (КТЖ)', 'Kazakhstan Temir Zholy (KTZ)'), t('ИИ-инициативы и инженерная разработка. Внутренняя платформа для ИИ-ассистентов и лёгких приложений, маршрутизация запросов между локально размещёнными моделями, автоматизация документов: OCR, проверка документов, многоязычные договоры.', 'AI initiatives & engineering delivery. Internal platform for AI assistants and lightweight apps, request routing across locally hosted models, document automation: OCR, document validation, multilingual contract workflows.')],
    ['2022–2025', t('Центр поддержки цифрового правительства', 'Digital Government Support Center'), t('Ведущий консультант (старший директор), направление G2B. Перепроектирование процессов в таможне, налогах и бюджетировании; упрощение таможенных процедур и трансграничное сотрудничество в инициативе USAID с пятью соседними странами.', 'Lead Consultant (Senior Director), Government-to-Business. Process redesign across customs, tax and budgeting; customs simplification and cross-border cooperation under a USAID initiative involving five neighbouring countries.')],
    ['2021–2022', t('Национальный инфокоммуникационный холдинг «Зерде»', 'Zerde National Infocommunication Holding'), t('Ведущий консультант, G2B. Упрощение и автоматизация налогового администрирования.', 'Lead Consultant, Government-to-Business. Simplification and automation in tax administration.')],
    ['2012–2021', t('Қазақстан Ғарыш Сапары, Национальный космический центр', 'Kazakhstan Gharysh Sapary, National Space Center'), t('Инженер-программист. Фронтенд платформы космических снимков, поиск снимков ускорен с минут до секунд; дашборд автопарка на 1 200+ трекеров.', 'Software engineer. Front end for an imagery platform; cut imagery search from minutes to seconds; fleet dashboard covering 1,200+ tracking devices.')]
  ];
  const advisory: [string, string, string][] = [
    ['2025–2026', t('ЮНЕСКО · национальный консультант', 'UNESCO · National Consultant'), t('Оценка готовности Казахстана к ИИ по методологии ЮНЕСКО (RAM): управление, влияние на общество, технологическая готовность.', 'Kazakhstan’s application of UNESCO’s AI Readiness Assessment Methodology: governance, societal impact, technical readiness.')],
    ['2025', t('International Trade Centre · национальный консультант', 'International Trade Centre · National Consultant'), t('Карта трансграничных торговых процедур в программе Ready4Trade Central Asia и рекомендации по безбумажной торговле.', 'Mapped cross-border trade procedures under Ready4Trade Central Asia and recommended changes for paperless trade.')],
    ['2024', t('ОБСЕ · внешний консультант, Таджикистан', 'OSCE · External Consultant, Tajikistan'), t('Концепция цифрового «единого окна» для свободных экономических зон.', 'Concept for a digital one-stop shop for free economic zones.')]
  ];
  const edu: [string, string][] = [
    ['2024', t('Медаль министра цифрового развития Республики Казахстан', 'Kazakhstan Minister of Digital Development medal')],
    ['2020', t('MBA, Bentley University (стипендиат Fulbright)', 'MBA, Bentley University (Fulbright Scholar)')],
    ['2019', t('Стипендиат программы Edmund S. Muskie', 'Edmund S. Muskie Fellow')],
    ['2012', t('Магистр информационных систем, Карагандинский государственный технический университет', 'Master’s in Information Systems, Karagandy State Technical University')],
    ['2008', t('Бакалавр компьютерных наук, Карагандинский государственный технический университет', 'Bachelor’s in Computer Science, Karagandy State Technical University')]
  ];
  return (
    <div className={x.page}>
      <section className={x.wrap}>
        <div className={x.profile}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            <span className={`${x.crumbs} ${x.fade}`} style={{ ['--d' as string]: '0.05s' }}><Link to={ROUTES.about}>{t('О студии', 'About')}</Link> / {t('Қанат', 'Kanat')}</span>
            <h1 className={`${x.mega} ${x.lines}`}>
              <span><span>{t('Қанат', 'Kanat')}</span></span>
              <span><span className={x.grad} style={{ ['--d' as string]: '0.08s' }}>{t('Базаралы', 'Bazaraly')}</span></span>
            </h1>
            <span className={`${x.mono} ${x.fade}`} style={{ color: 'var(--fg)' }}>Applied AI Engineering & Product Leadership</span>
            <p className={`${x.lead} ${x.fade}`}>{t('Руководит прикладными ИИ-инициативами в национальной железнодорожной компании Казахстана. Доводит корпоративные продукты от проектирования процесса до работающего софта: задаёт приоритеты продукта, принимает архитектурные решения и руководит ядром команды из трёх разработчиков. В его работе — корпоративные ассистенты, работа с документами, инференс на локально размещённых моделях и поддержка решений в промышленности.', 'Kanat Bazaraly leads applied AI initiatives at Kazakhstan’s national railway. He takes enterprise products from workflow design to working software, sets product priorities, makes architecture decisions and leads a core team of three developers. His work spans enterprise assistants, document workflows, inference with locally hosted models and industrial decision support.')}</p>
            <div className={`${x.row} ${x.fade}`} style={{ ['--d' as string]: '0.7s' }}>
              <a href={LINKEDIN} target="_blank" rel="noopener" className={x.btn}>LinkedIn <span className={x.arr}>↗</span></a>
              <a href="#career" className={x.btnLine}>{t('Опыт', 'Experience')} ↓</a>
            </div>
          </div>
          <div className={`${x.portraitBox} ${x.fade}`} style={{ ['--d' as string]: '0.3s' }}>
            <ShardAssembly src="/people/kanat-bazaraly.jpg" alt={t('Қанат Базаралы', 'Kanat Bazaraly')} cols={10} rows={12} />
          </div>
        </div>

        <div className={x.split}>
          <div><span className={x.mono}>{t('коротко', 'in short')}</span></div>
          <p className={x.lead} data-reveal="">{t('За плечами — разработка программного обеспечения, перепроектирование процессов в государственном секторе и работа по оценке готовности к ИИ для ЮНЕСКО в Казахстане. MBA Bentley University, где он учился как стипендиат Fulbright, и магистратура по информационным системам. Через minders lab и сообщество minders он делится тем, что нужно, чтобы строить ИИ-системы, которыми люди пользуются в повседневной работе.', 'His background includes software engineering, public-sector process redesign and AI readiness work for UNESCO in Kazakhstan. He holds an MBA from Bentley University, where he studied as a Fulbright Scholar, and a master’s degree in information systems. Through minders lab and the minders community, he shares what it takes to build AI systems that people can use in their everyday work.')}</p>
        </div>

        <div className={x.split}>
          <div><span className={x.mono}>{t('направления', 'focus')}</span><h2 className={x.h2}>{t('Чем занимается', 'Focus areas')}</h2></div>
          <div className={x.tiles}>{focus.map(([k, v], i) => <div key={k} data-reveal="" style={{ ['--d' as string]: `${i * 0.06}s` }}><span className={x.mono}>{String(i + 1).padStart(2, '0')}</span><h3 className={x.h3}>{k}</h3><p className={x.body}>{v}</p></div>)}</div>
        </div>

        <div id="career" className={x.split} style={{ scrollMarginTop: 72 }}>
          <div><span className={x.mono}>{t('карьера', 'career')}</span><h2 className={x.h2}>{t('Где работал', 'Career')}</h2></div>
          <div className={x.list}>{career.map(([y, org, d]) => <div key={org} className={x.listRow} data-reveal=""><span>{y}</span><div><b>{org}</b><p>{d}</p></div></div>)}</div>
        </div>

        <div className={x.split}>
          <div><span className={x.mono}>{t('консалтинг', 'advisory')}</span><h2 className={x.h2}>{t('Международные проекты', 'Selected advisory')}</h2></div>
          <div className={x.list}>{advisory.map(([y, org, d]) => <div key={org} className={x.listRow} data-reveal=""><span>{y}</span><div><b>{org}</b><p>{d}</p></div></div>)}</div>
        </div>

        <div className={x.split}>
          <div><span className={x.mono}>{t('образование', 'education')}</span><h2 className={x.h2}>{t('Образование и награды', 'Education & recognition')}</h2></div>
          <div className={x.list}>{edu.map(([y, d]) => <div key={d} className={x.listRow} data-reveal=""><span>{y}</span><div><b style={{ marginBottom: 0 }}>{d}</b></div></div>)}</div>
        </div>
      </section>

      <section id="experience" className={`${x.sec} ${x.dark}`} style={{ scrollMarginTop: 72, marginTop: 'clamp(32px, 5vw, 72px)' }}>
        <div className={x.wrap}>
          <div className={x.secHead}>
            <span className={x.mono}>{t('работы', 'work')}</span>
            <h2 className={x.big} data-reveal="">{t('Что построено', 'What has been built')}</h2>
          </div>
          <WorkList kinds={['founder', 'studio']} />
        </div>
      </section>

      <section className={x.wrap} style={{ paddingTop: 'clamp(48px, 7vw, 104px)' }}>
        <div className={x.split} style={{ borderTop: 0 }}>
          <div><span className={x.mono}>{t('сообщество', 'community')}</span><h2 className={x.h2}>{t('Сообщество и выступления', 'Community and speaking')}</h2></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <p className={x.lead} data-reveal="">{t('Основатель minders astana — сообщества в Астане о том, как проектировать и внедрять ИИ-системы, и Bolzhau Tech. Был президентом Astana Toastmasters, провёл более 40 выступлений и запустил казахоязычный speaking club.', 'Founder of minders astana, an Astana community on designing and shipping AI systems, and of Bolzhau Tech. Former president of Astana Toastmasters, with 40+ talks given; launched a Kazakh-language speaking club.')}</p>
            <a href="https://minders.kz" target="_blank" rel="noopener" className={x.ulink} style={{ alignSelf: 'flex-start' }}>minders.kz ↗</a>
          </div>
        </div>
      </section>
      <StudioFooter />
    </div>
  );
}
