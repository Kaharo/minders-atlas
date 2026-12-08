import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { LabFooter } from '@/shared/ui/LabFooter';
import { ContactBlock } from '@/widgets/lab';
import s from '@/shared/ui/lab.module.css';

/** О студии: что делаем, как работаем, команда, направления. Работы основателя у работодателя здесь не выдаются за проекты студии. */
export function AboutPage() {
  const { t } = useLocale();
  useEffect(() => { document.title = t('О студии · minders lab', 'About · minders lab'); }, [t]);
  const services = [
    [t('Корпоративные агенты и ассистенты', 'Enterprise agents and assistants'), t('Под конкретный внутренний процесс: документы, проверки, справки, заявки.', 'Built around a specific internal workflow: documents, checks, briefs, requests.')],
    [t('ИИ-нативные продукты', 'AI-native products'), t('От узкого прототипа до продукта, который выдерживает реальных пользователей.', 'From a narrow prototype to a product that holds up with real users.')],
    [t('Локальный инференс', 'Locally hosted inference'), t('Модели внутри периметра, выбор модели по задаче, компромисс качества, задержки и стоимости.', 'Models inside your perimeter, model choice per task, an explicit quality–latency–cost trade-off.')],
    [t('Обучение руководителей', 'Leadership training'), t('Программы, после которых руководитель понимает ИИ и отвечает за план внедрения.', 'Programmes after which a leader understands AI and owns an implementation plan.')]
  ];
  const directions = [
    { wm: 'atlas', to: ROUTES.request, v: t('Инженерный атлас: карта ИИ-систем, глоссарий, инциденты и ежедневный Пульс.', 'Engineering atlas: a map of AI systems, glossary, incidents and a daily Pulse.') },
    { wm: 'learning', to: ROUTES.learning, v: t('Программы для руководителей и команд.', 'Programmes for leaders and teams.') },
    { wm: 'astana', href: 'https://minders.kz', v: t('Сообщество в Астане о том, как строить ИИ-системы.', 'An Astana community on building AI systems.') }
  ];
  return (
    <div className={s.page} style={{ gap: 48 }}>
      <section className={s.hero} style={{ maxWidth: 820, paddingTop: 36 }}>
        <span className={s.kicker}>{t('о студии', 'about')}</span>
        <h1 className={s.display}>{t('Проектируем от рабочего процесса, ', 'We design around the workflow, ')}<span className={s.grad}>{t('проверяем оценками', 'and prove it with evaluation')}</span></h1>
        <p className={s.lead}>{t('minders lab — студия ИИ-инженерии из Астаны. Берём одну задачу, строим узкий прототип на реальных данных и по оценкам и обратной связи решаем, что делать дальше.', 'minders lab is an AI engineering studio based in Astana. We take one task, build a narrow prototype on real data, and use evaluation and feedback to decide what comes next.')}</p>
      </section>

      <section className={s.split}>
        <div className={s.section} style={{ gap: 6 }}><span className={s.kicker}>{t('что делаем', 'what we do')}</span><h2 className={s.h2}>{t('Какие задачи берём', 'The work we take on')}</h2></div>
        <div className={s.grid2}>{services.map(([k, v]) => <div key={k} className={s.tile}><span className={s.h3}>{k}</span><span className={s.text} style={{ fontSize: 13.5 }}>{v}</span></div>)}</div>
      </section>

      <section className={s.split}>
        <div className={s.section} style={{ gap: 6 }}><span className={s.kicker}>{t('команда', 'team')}</span><h2 className={s.h2}>{t('Кто мы', 'Who we are')}</h2></div>
        <div className={s.section} style={{ gap: 16 }}>
          <p className={s.text} style={{ fontSize: 15 }}>{t('Мы небольшая команда на стыке продукта, дизайна и инженерии: фронтенд и бэкенд, UX/UI и прикладной ИИ. Сначала описываем рабочий процесс и договариваемся, какой результат считать полезным. Потом строим узкий прототип и по оценкам и обратной связи решаем, что улучшить перед запуском.', 'We’re a small team working across product, design and engineering. Our work covers frontend and backend development, UX/UI and applied AI. We start by mapping the workflow and defining what a useful result looks like. Then we build a narrow prototype and use evaluation and feedback to decide what to improve before rollout.')}</p>
          <div className={s.grid3}>
            <Link to={ROUTES.kanat} className={s.card} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <img src="/people/kanat-bazaraly.jpg" alt="" width={56} height={56} style={{ borderRadius: '50%', flex: 'none' }} />
              <span><span className={s.h3} style={{ display: 'block' }}>{t('Қанат Базаралы', 'Kanat Bazaraly')}</span><span className={s.small}>{t('основатель · продукт и архитектура', 'founder · product and architecture')}</span></span>
            </Link>
            <div className={s.tile}><span className={s.h3}>{t('Инженерия', 'Engineering')}</span><span className={s.text} style={{ fontSize: 13.5 }}>{t('Фронтенд, бэкенд, интеграции, развёртывание моделей.', 'Frontend, backend, integrations, model deployment.')}</span></div>
            <div className={s.tile}><span className={s.h3}>{t('Дизайн', 'Design')}</span><span className={s.text} style={{ fontSize: 13.5 }}>{t('UX/UI и исследования с пользователями.', 'UX/UI and user research.')}</span></div>
          </div>
        </div>
      </section>

      <section className={s.split}>
        <div className={s.section} style={{ gap: 6 }}><span className={s.kicker}>{t('направления', 'directions')}</span><h2 className={s.h2}>{t('Что ещё есть у minders', 'More from minders')}</h2></div>
        <div className={s.grid3}>
          {directions.map(d => {
            const inner = <><img src={`/brand/minders-${d.wm}-inline.svg`} alt={`minders ${d.wm}`} className={s.wm} style={{ height: 22 }} /><span className={s.text} style={{ fontSize: 13.5 }}>{d.v}</span></>;
            return d.to ? <Link key={d.wm} to={d.to} className={s.card}>{inner}</Link> : <a key={d.wm} href={d.href} target="_blank" rel="noopener" className={s.card}>{inner}</a>;
          })}
        </div>
      </section>

      <ContactBlock />
      <LabFooter />
    </div>
  );
}
