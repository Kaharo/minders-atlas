import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { LabFooter } from '@/shared/ui/LabFooter';
import { WorkList, LINKEDIN } from '@/widgets/lab';
import s from '@/shared/ui/lab.module.css';

/** Канонический профиль Қаната. Справка — от третьего лица. */
export function KanatPage() {
  const { t } = useLocale();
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
    <div className={s.page} style={{ gap: 48 }}>
      <section className={s.split} style={{ borderTop: 0, paddingTop: 36 }}>
        <div><img src="/people/kanat-bazaraly.jpg" alt={t('Қанат Базаралы', 'Kanat Bazaraly')} className={s.portrait} width={320} height={320} /></div>
        <div className={s.section} style={{ gap: 14 }}>
          <span className={s.small}><Link to={ROUTES.about}>{t('О нас', 'About')}</Link> / {t('Қанат', 'Kanat')}</span>
          <h1 className={s.display} style={{ fontSize: 'clamp(34px, 5vw, 52px)' }}>{t('Қанат Базаралы', 'Kanat Bazaraly')}</h1>
          <span className={s.kicker}>Applied AI Engineering & Product Leadership</span>
          <p className={s.lead}>{t('Руководит прикладными ИИ-инициативами в национальной железнодорожной компании Казахстана. Доводит корпоративные продукты от проектирования процесса до работающего софта: задаёт приоритеты продукта, принимает архитектурные решения и руководит ядром команды из трёх разработчиков. В его работе — корпоративные ассистенты, работа с документами, инференс на локально размещённых моделях и поддержка решений в промышленности.', 'Kanat Bazaraly leads applied AI initiatives at Kazakhstan’s national railway. He takes enterprise products from workflow design to working software, sets product priorities, makes architecture decisions and leads a core team of three developers. His work spans enterprise assistants, document workflows, inference with locally hosted models and industrial decision support.')}</p>
          <p className={s.text} style={{ fontSize: 15, maxWidth: 680 }}>{t('За плечами — разработка программного обеспечения, перепроектирование процессов в государственном секторе и работа по оценке готовности к ИИ для ЮНЕСКО в Казахстане. MBA Bentley University, где он учился как стипендиат Fulbright, и магистратура по информационным системам. Через minders lab и сообщество minders он делится тем, что нужно, чтобы строить ИИ-системы, которыми люди пользуются в повседневной работе.', 'His background includes software engineering, public-sector process redesign and AI readiness work for UNESCO in Kazakhstan. He holds an MBA from Bentley University, where he studied as a Fulbright Scholar, and a master’s degree in information systems. Through minders lab and the minders community, he shares what it takes to build AI systems that people can use in their everyday work.')}</p>
          <div className={s.row} style={{ marginTop: 4 }}>
            <a href={LINKEDIN} target="_blank" rel="noopener" className={s.cta}>LinkedIn</a>
            <a href="#experience" className={s.ghost}>{t('Опыт', 'Experience')}</a>
          </div>
        </div>
      </section>

      <section className={s.split}>
        <div className={s.section} style={{ gap: 6 }}><span className={s.kicker}>{t('направления', 'focus')}</span><h2 className={s.h2}>{t('Чем занимается', 'Focus areas')}</h2></div>
        <div className={s.grid2}>{focus.map(([k, v]) => <div key={k} className={s.tile}><span className={s.h3}>{k}</span><span className={s.text} style={{ fontSize: 13.5 }}>{v}</span></div>)}</div>
      </section>

      <section id="experience" className={s.section} style={{ gap: 18, scrollMarginTop: 90 }}>
        <h2 className={s.h1} style={{ fontSize: 30 }}>{t('Опыт и работы', 'Experience and work')}</h2>
        <WorkList kinds={['founder', 'studio']} />
      </section>

      <section className={s.split}>
        <div className={s.section} style={{ gap: 6 }}><span className={s.kicker}>{t('карьера', 'career')}</span><h2 className={s.h2}>{t('Где работал', 'Career')}</h2></div>
        <dl className={s.facts}>{career.map(([y, org, d]) => [<dt key={org + 'y'}>{y}</dt>, <dd key={org}><b style={{ color: 'var(--ink)' }}>{org}</b><br />{d}</dd>])}</dl>
      </section>

      <section className={s.split}>
        <div className={s.section} style={{ gap: 6 }}><span className={s.kicker}>{t('консалтинг', 'advisory')}</span><h2 className={s.h2}>{t('Международные проекты', 'Selected advisory')}</h2></div>
        <dl className={s.facts}>{advisory.map(([y, org, d]) => [<dt key={org + 'y'}>{y}</dt>, <dd key={org}><b style={{ color: 'var(--ink)' }}>{org}</b><br />{d}</dd>])}</dl>
      </section>

      <section className={s.split}>
        <div className={s.section} style={{ gap: 6 }}><span className={s.kicker}>{t('образование', 'education')}</span><h2 className={s.h2}>{t('Образование и награды', 'Education & recognition')}</h2></div>
        <dl className={s.facts}>{edu.map(([y, d]) => [<dt key={d + 'y'}>{y}</dt>, <dd key={d}>{d}</dd>])}</dl>
      </section>

      <section className={s.split}>
        <div className={s.section} style={{ gap: 6 }}><span className={s.kicker}>{t('сообщество', 'community')}</span><h2 className={s.h2}>{t('Сообщество и выступления', 'Community and speaking')}</h2></div>
        <div className={s.section} style={{ gap: 10 }}>
          <p className={s.text} style={{ fontSize: 15 }}>{t('Основатель minders astana — сообщества в Астане о том, как проектировать и внедрять ИИ-системы, и Bolzhau Tech. Был президентом Astana Toastmasters, провёл более 40 выступлений и запустил казахоязычный speaking club.', 'Founder of minders astana, an Astana community on designing and shipping AI systems, and of Bolzhau Tech. Former president of Astana Toastmasters, with 40+ talks given; launched a Kazakh-language speaking club.')}</p>
          <a href="https://minders.kz" target="_blank" rel="noopener" className={s.link}>minders.kz ↗</a>
        </div>
      </section>
      <LabFooter />
    </div>
  );
}
