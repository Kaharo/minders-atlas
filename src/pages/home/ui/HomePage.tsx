import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { LabFooter, CONTACT } from '@/shared/ui/LabFooter';
import { PROGRAMS, BLOCK_COLOR } from '@/entities/learning';
import s from '@/shared/ui/lab.module.css';

/** Главная minders lab: два входа (Atlas и Обучение), как мы работаем, практика, контакт. */
export function HomePage() {
  const { t, pick } = useLocale();
  useEffect(() => { document.title = 'minders lab'; }, []);
  const program = PROGRAMS[0];
  const steps = [
    { id: 'understand' as const, k: 'Understand', v: t('Общий язык с технической командой: как устроен ИИ и где его пределы.', 'A shared language with the tech team: how AI works and where its limits are.') },
    { id: 'build' as const, k: 'Build', v: t('Пилот на данных вашей организации: задача, метрика, прототип, проверка качества.', 'A pilot on your own data: task, metric, prototype, quality check.') },
    { id: 'lead' as const, k: 'Lead', v: t('Риски, роли и план внедрения, за который руководитель отвечает.', 'Risks, roles and an implementation plan the leader owns.') }
  ];
  return (
    <div className={s.page}>
      <section className={s.hero}>
        <span className={s.kicker}>minders lab</span>
        <h1 className={s.display}>{t('Лаборатория, где руководители', 'A lab where leaders')} <span className={s.grad}>{t('учатся работать с ИИ', 'learn to work with AI')}</span></h1>
        <p className={s.lead}>{t('Исследуем, как устроены ИИ-системы, обучаем руководителей и команды и помогаем запускать ИИ-проекты на данных организации.', 'We study how AI systems work, teach leaders and teams, and help organisations launch AI projects on their own data.')}</p>
        <div className={s.row} style={{ marginTop: 6 }}>
          <Link to={ROUTES.learning} className={s.cta}>{t('Программы обучения', 'Learning programmes')}</Link>
          <Link to={ROUTES.request} className={s.ghost}>{t('Открыть Atlas', 'Open the Atlas')}</Link>
        </div>
      </section>

      <section className={s.grid2}>
        <Link to={ROUTES.request} className={s.card}>
          <img src="/brand/minders-atlas-inline.svg" alt="minders atlas" className={s.wm} />
          <p className={s.text}>{t('Интерактивная карта того, как устроены ИИ-системы: термины, исследования, инциденты и рейтинги моделей на одной схеме. Каждый день — Пульс отрасли.', 'An interactive map of how AI systems work: terms, research, incidents and model rankings on one diagram. Plus a daily industry Pulse.')}</p>
          <div className={s.chips}>
            <span className={s.chip}>{t('Карта', 'Map')}</span>
            <span className={s.chip}>{t('Глоссарий', 'Glossary')}</span>
            <span className={s.chip}>{t('Пульс', 'Pulse')}</span>
          </div>
          <span className={s.link} style={{ marginTop: 'auto' }}>{t('Открыть Atlas →', 'Open the Atlas →')}</span>
        </Link>
        <Link to={ROUTES.learning} className={s.card}>
          <img src="/brand/minders-learning-inline.svg" alt="minders learning" className={s.wm} />
          <p className={s.text}>{t('Практические программы по ИИ для руководителей и команд. Первая — ', 'Practical AI programmes for leaders and teams. The first is ')}<b>{pick(program.title)}</b>{t(': ', ': ')}{pick(program.format)}.</p>
          <div className={s.chips}>{program.blocks.map(b => <span key={b.id} className={s.chip}><i className={s.dot} style={{ background: BLOCK_COLOR[b.id] }} />{pick(b.title)}</span>)}</div>
          <span className={s.link} style={{ marginTop: 'auto' }}>{t('Смотреть программу →', 'See the programme →')}</span>
        </Link>
      </section>

      <section className={s.section}>
        <div className={s.sectionHead}><h2 className={s.h2}>{t('Три шага от понимания к результату', 'Three steps from understanding to results')}</h2></div>
        <div className={s.grid3}>
          {steps.map((x, i) => (
            <div key={x.id} className={s.tile}>
              <span className={s.row} style={{ gap: 8 }}><i className={s.dot} style={{ background: BLOCK_COLOR[x.id] }} /><span className={s.no}>0{i + 1}</span></span>
              <span className={s.h3}>{x.k}</span>
              <span className={s.text}>{x.v}</span>
            </div>
          ))}
        </div>
      </section>

      <section className={s.card}>
        <span className={s.kicker}>{t('практика', 'practice')}</span>
        <div className={s.grid4}>
          <div><div className={s.num}>28</div><div className={s.small}>{t('ИИ-проектов в портфеле, который ведёт команда', 'AI projects in the portfolio the team runs')}</div></div>
          <div><div className={s.num}>5</div><div className={s.small}>{t('направлений: платформы, ассистенты, эксперты, аналитика', 'directions: platforms, assistants, experts, analytics')}</div></div>
          <div><div className={s.num}>8</div><div className={s.small}>{t('занятий в программе для руководителей', 'sessions in the leadership programme')}</div></div>
          <div><div className={s.num}>{t('3 языка', '3 languages')}</div><div className={s.small}>{t('казахский, русский, английский', 'Kazakh, Russian, English')}</div></div>
        </div>
        <Link to={ROUTES.about} className={s.link}>{t('О команде и проектах →', 'About the team and projects →')}</Link>
      </section>

      <section className={s.row} style={{ justifyContent: 'space-between' }}>
        <h2 className={s.h2}>{t('Начните с одного процесса и одной метрики', 'Start with one process and one metric')}</h2>
        <a href={CONTACT.telegram} target="_blank" rel="noopener" className={s.cta}>{t('Обсудить задачу', 'Discuss a task')}</a>
      </section>
      <LabFooter />
    </div>
  );
}
