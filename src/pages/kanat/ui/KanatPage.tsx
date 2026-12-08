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
  return (
    <div className={s.page} style={{ gap: 48 }}>
      <section className={s.split} style={{ borderTop: 0, paddingTop: 36 }}>
        <div><img src="/people/kanat-bazaraly.jpg" alt={t('Қанат Базаралы', 'Kanat Bazaraly')} className={s.portrait} width={320} height={320} /></div>
        <div className={s.section} style={{ gap: 14 }}>
          <span className={s.small}><Link to={ROUTES.about}>{t('О нас', 'About')}</Link> / {t('Қанат', 'Kanat')}</span>
          <h1 className={s.display} style={{ fontSize: 'clamp(34px, 5vw, 52px)' }}>{t('Қанат Базаралы', 'Kanat Bazaraly')}</h1>
          <span className={s.kicker}>Applied AI Engineering & Product Leadership</span>
          <p className={s.lead}>{t('Руководит прикладными ИИ-инициативами в национальной железнодорожной компании Казахстана. Задаёт направление продукта, принимает архитектурные решения и ведёт разработку. В его работе — корпоративные ассистенты, работа с документами, инференс на локально размещённых моделях и поддержка решений в промышленности.', 'Kanat Bazaraly leads applied AI initiatives at Kazakhstan’s national railway. He sets product direction, makes architecture decisions and leads engineering delivery. His work spans enterprise assistants, document workflows, inference with locally hosted models and industrial decision support.')}</p>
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
