import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { LabFooter } from '@/shared/ui/LabFooter';
import { WorkList, ResourceList, ContactBlock } from '@/widgets/lab';
import s from '@/shared/ui/lab.module.css';

/** Главная minders lab: студия прикладного ИИ. Сразу после первого экрана — работы, основатель, команда, материалы, контакт. */
export function HomePage() {
  const { t } = useLocale();
  const { hash } = useLocation();
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView(); }, [hash]);
  useEffect(() => { document.title = t('minders lab — студия прикладного ИИ', 'minders lab — applied AI engineering studio'); }, [t]);
  return (
    <div className={s.page} style={{ gap: 56 }}>
      <section className={s.hero} style={{ maxWidth: 860, paddingTop: 44 }}>
        <span className={s.kicker}>minders lab · AI engineering studio</span>
        <h1 className={s.display}>{t('Строим прикладные ИИ-системы для ', 'We build applied AI systems for ')}<span className={s.grad}>{t('реальных корпоративных процессов', 'real enterprise workflows')}</span>.</h1>
        <p className={s.lead}>{t('minders lab — студия ИИ-инженерии: корпоративные агенты, ИИ-нативные продукты и инференс на локально размещённых моделях. Проектируем от рабочего процесса, затем строим, оцениваем и дорабатываем вместе с теми, кто этим пользуется.', 'minders lab is an AI engineering studio focused on enterprise agents, AI-native products and locally hosted inference. We design around the workflow, then build, evaluate and iterate with the people who use it.')}</p>
        <div className={s.row} style={{ marginTop: 8 }}>
          <a href="#work" className={s.cta}>{t('Избранные работы', 'View selected work')}</a>
          <Link to={ROUTES.kanat} className={s.ghost}>{t('О Қанате', 'About Kanat')}</Link>
        </div>
      </section>

      <section id="work" className={s.section} style={{ gap: 18, scrollMarginTop: 90 }}>
        <div className={s.sectionHead}><h2 className={s.h1} style={{ fontSize: 32 }}>{t('Избранные работы', 'Selected work')}</h2></div>
        <WorkList />
      </section>

      <section className={s.split}>
        <div className={s.section} style={{ gap: 14 }}>
          <span className={s.kicker}>{t('основатель', 'founder')}</span>
          <img src="/people/kanat-bazaraly.jpg" alt={t('Қанат Базаралы', 'Kanat Bazaraly')} className={s.portrait} style={{ maxWidth: 200 }} width={200} height={200} />
        </div>
        <div className={s.section} style={{ gap: 12 }}>
          <h2 className={s.h2}>{t('Қанат Базаралы', 'Kanat Bazaraly')}</h2>
          <span className={s.small}>Applied AI Engineering & Product Leadership</span>
          <p className={s.text} style={{ fontSize: 15 }}>{t('Руководит прикладными ИИ-инициативами в национальной железнодорожной компании Казахстана: задаёт направление продукта, принимает архитектурные решения и ведёт разработку. Корпоративные ассистенты, работа с документами, инференс на локальных моделях и поддержка решений в промышленности.', 'Leads applied AI initiatives at Kazakhstan’s national railway. Sets product direction, makes architecture decisions and leads engineering delivery across enterprise assistants, document workflows, locally hosted inference and industrial decision support.')}</p>
          <Link to={ROUTES.kanat} className={s.link}>{t('Профиль и опыт →', 'Profile and experience →')}</Link>
        </div>
      </section>

      <section className={s.split}>
        <div className={s.section} style={{ gap: 6 }}>
          <span className={s.kicker}>{t('команда', 'team')}</span>
          <h2 className={s.h2}>{t('Как мы работаем', 'How we work')}</h2>
        </div>
        <div className={s.section} style={{ gap: 18 }}>
          <p className={s.text} style={{ fontSize: 15 }}>{t('Мы небольшая команда на стыке продукта, дизайна и инженерии: фронтенд и бэкенд, UX/UI и прикладной ИИ. Сначала описываем рабочий процесс и договариваемся, какой результат считать полезным. Потом строим узкий прототип и по оценкам и обратной связи решаем, что улучшить перед запуском.', 'We’re a small team working across product, design and engineering. Our work covers frontend and backend development, UX/UI and applied AI. We start by mapping the workflow and defining what a useful result looks like. Then we build a narrow prototype and use evaluation and feedback to decide what to improve before rollout.')}</p>
          <div className={s.grid3}>
            {[
              ['01', t('Процесс', 'Workflow'), t('Кто, что и в какой момент делает. Где ошибка стоит дороже всего.', 'Who does what, and when. Where a mistake costs the most.')],
              ['02', t('Узкий прототип', 'Narrow prototype'), t('Одна задача, реальные документы и пользователи, явная метрика.', 'One task, real documents and users, an explicit metric.')],
              ['03', t('Оценка', 'Evaluation'), t('Тестовый набор, проверка качества и решение: улучшать, масштабировать или остановить.', 'A test set, quality checks and a decision: improve, scale or stop.')]
            ].map(([n, k, v]) => <div key={n} className={s.tile}><span className={s.no}>{n}</span><span className={s.h3}>{k}</span><span className={s.text} style={{ fontSize: 13.5 }}>{v}</span></div>)}
          </div>
        </div>
      </section>

      <section className={s.split}>
        <div className={s.section} style={{ gap: 6 }}>
          <span className={s.kicker}>{t('материалы', 'resources')}</span>
          <h2 className={s.h2}>{t('Обучение и материалы', 'Learning and resources')}</h2>
          <Link to={ROUTES.learning} className={s.link}>{t('Все программы →', 'All programmes →')}</Link>
        </div>
        <ResourceList />
      </section>

      <section className={s.split}>
        <div className={s.section} style={{ gap: 6 }}>
          <span className={s.kicker}>{t('сообщество', 'community')}</span>
          <h2 className={s.h2}>minders astana</h2>
        </div>
        <div className={s.section} style={{ gap: 10 }}>
          <p className={s.text} style={{ fontSize: 15 }}>{t('Сообщество в Астане для тех, кто проектирует и внедряет ИИ-системы. Встречи, разборы и открытый инженерный атлас.', 'A community in Astana for people who design and ship AI systems. Meetups, deep dives and an open engineering atlas.')}</p>
          <div className={s.row} style={{ gap: 16 }}>
            <a href="https://minders.kz" target="_blank" rel="noopener" className={s.link}>minders.kz ↗</a>
            <Link to={ROUTES.request} className={s.link}>{t('Инженерный атлас →', 'Engineering atlas →')}</Link>
          </div>
        </div>
      </section>

      <ContactBlock />
      <LabFooter />
    </div>
  );
}
