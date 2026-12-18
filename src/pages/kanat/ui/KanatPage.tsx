import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { useReveal } from '@/shared/ui/DotField';
import { ShardAssembly } from '@/shared/ui/ShardAssembly';
import { LINKEDIN, TELEGRAM, StudioFooter } from '@/widgets/lab';
import { TeamCards } from '@/widgets/team';
import x from '@/shared/ui/studio.module.css';
import c from './cv.module.css';

/** Канонический профиль Қаната. Справка — от третьего лица. */
export function KanatPage() {
  const { t, locale } = useLocale();
  useReveal(locale);
  useEffect(() => { document.title = t('Қанат Базаралы · minders lab', 'Kanat Bazaraly · minders lab'); }, [t]);
  const career: [string, string, string, string][] = [
    [t('Сейчас', 'Present'), t('Казахстан темир жолы (КТЖ)', 'Kazakhstan Temir Zholy (KTZ)'), t('ИИ-инициативы и инженерная разработка', 'AI initiatives & engineering delivery'), t('Внутренняя платформа для ИИ-ассистентов и лёгких приложений, маршрутизация запросов между локально размещёнными моделями, автоматизация документов: OCR, проверка документов, многоязычные договоры.', 'Internal platform for AI assistants and lightweight apps, request routing across locally hosted models, document automation: OCR, document validation, multilingual contract workflows.')],
    ['2022 – 2025', t('Центр поддержки цифрового правительства', 'Digital Government Support Center'), t('Ведущий консультант (старший директор), G2B', 'Lead Consultant (Senior Director), Government-to-Business'), t('Перепроектирование процессов в таможне, налогах и бюджетировании; упрощение таможенных процедур и трансграничное сотрудничество в инициативе USAID с пятью соседними странами.', 'Process redesign across customs, tax and budgeting; customs simplification and cross-border cooperation under a USAID initiative involving five neighbouring countries.')],
    ['2021 – 2022', t('Холдинг «Зерде»', 'Zerde National Infocommunication Holding'), t('Ведущий консультант, G2B', 'Lead Consultant, Government-to-Business'), t('Упрощение и автоматизация налогового администрирования.', 'Simplification and automation in tax administration.')],
    ['2012 – 2021', t('Қазақстан Ғарыш Сапары', 'Kazakhstan Gharysh Sapary, National Space Center'), t('Инженер-программист', 'Software engineer'), t('Фронтенд платформы космических снимков, поиск снимков ускорен с минут до секунд; дашборд автопарка на 1 200+ трекеров.', 'Front end for an imagery platform; cut imagery search from minutes to seconds; fleet dashboard covering 1,200+ tracking devices.')]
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
  const skills = [
    t('ИИ-агенты и ассистенты', 'AI agents & assistants'), t('Локальные модели', 'Locally hosted inference'),
    t('Автоматизация документов', 'Document automation'), t('Руководство продуктом', 'Product leadership'), t('Перепроектирование процессов', 'Process redesign')
  ];
  const row = ([y, org, role, text]: [string, string, string, string?]) => (
    <div key={org + y} className={c.row} data-reveal="">
      <span className={c.when}>{y}</span>
      <div><b className={c.org}>{org}</b>{role && <span className={c.role}>{role}</span>}{text && <p>{text}</p>}</div>
    </div>
  );
  return (
    <div className={x.page}>
      <section className={x.wrap}>
        <article className={c.sheet}>
          <header className={c.head}>
            <div className={c.headText}>
              <span className={`${c.label} ${x.fade}`} style={{ ['--d' as string]: '0.05s' }}>{t('Резюме', 'Resume')}</span>
              <span className={`${c.sub} ${x.fade}`} style={{ ['--d' as string]: '0.15s' }}>Applied AI Engineering & Product Leadership</span>
              <h1 className={`${c.name} ${x.lines}`}>
                <span><span>{t('Қанат', 'Kanat')} <i className={x.grad}>{t('Базаралы', 'Bazaraly')}</i></span></span>
              </h1>
              <div className={`${c.contacts} ${x.fade}`} style={{ ['--d' as string]: '0.5s' }}>
                <span>{t('Астана, Казахстан', 'Astana, Kazakhstan')}</span>
                <a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn ↗</a>
                <a href={TELEGRAM} target="_blank" rel="noopener">Telegram ↗</a>
                <Link to={ROUTES.home}>minderslab.com</Link>
              </div>
            </div>
            <div className={c.photo}>
              <div className={x.portraitBox}>
                <ShardAssembly track="intro" src="/people/kanat-bazaraly.jpg" alt={t('Қанат Базаралы', 'Kanat Bazaraly')} cols={10} rows={12} />
              </div>
            </div>
          </header>

          <section className={c.sec} id="career">
            <h2 className={c.h}>{t('Опыт', 'Experience')}</h2>
            {career.map(r => row(r))}
          </section>

          <section className={c.sec}>
            <h2 className={c.h}>{t('Международные проекты', 'Advisory')}</h2>
            {advisory.map(([y, org, text]) => { const [o, role] = org.split(' · '); return row([y, o, role ?? '', text]); })}
          </section>

          <section className={c.sec}>
            <h2 className={c.h}>{t('Образование и награды', 'Education & recognition')}</h2>
            {edu.map(([y, d]) => row([y, d, '']))}
          </section>

          <section className={c.sec}>
            <h2 className={c.h}>{t('Команда', 'Team')}</h2>
            <div style={{ paddingTop: 26, maxWidth: 760 }}><TeamCards /></div>
          </section>

          <div className={c.three}>
            <section>
              <h2 className={c.h}>{t('Навыки', 'Skills')}</h2>
              <ul className={c.skills}>{skills.map((k, i) => <li key={k} data-reveal="" style={{ ['--d' as string]: `${i * 0.06}s` }}><span>{k}</span><i /></li>)}</ul>
            </section>
            <section>
              <h2 className={c.h}>{t('О себе', 'Statement')}</h2>
              <p className={c.text} data-reveal="">{t('Руководит прикладными ИИ-инициативами в национальной железнодорожной компании Казахстана: от проектирования процесса до работающей системы.', 'Leads applied AI initiatives at Kazakhstan’s national railway, taking enterprise products from workflow design to working software.')}</p>
              <Link to={ROUTES.products} className={x.ulink} data-reveal="">{t('Продукты', 'Products')} →</Link>
            </section>
            <section>
              <h2 className={c.h}>{t('Ссылки', 'Links')}</h2>
              <ul className={c.links} data-reveal="">
                <li><a href={LINKEDIN} target="_blank" rel="noopener">linkedin.com/in/kanat-bazaraly</a></li>
                <li><a href={TELEGRAM} target="_blank" rel="noopener">Telegram</a></li>
                <li><a href="https://minders.kz" target="_blank" rel="noopener">minders.kz</a><em>{t('основатель сообщества', 'community founder')}</em></li>
                <li><Link to={ROUTES.about}>{t('О студии', 'About the studio')}</Link></li>
              </ul>
            </section>
          </div>
        </article>
      </section>
      <StudioFooter />
    </div>
  );
}
