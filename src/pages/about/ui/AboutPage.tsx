import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { useReveal } from '@/shared/ui/DotField';
import { Icon } from '@/shared/ui/icons';
import { Wordmark } from '@/shared/ui/Wordmark';
import { ContactBlock, StudioFooter } from '@/widgets/lab';
import { TeamCards } from '@/widgets/team';
import x from '@/shared/ui/studio.module.css';

/** О студии: что делаем, как работаем, команда, направления. Работы основателя у работодателя здесь не выдаются за проекты студии. */
export function AboutPage() {
  const { t, locale } = useLocale();
  useReveal(locale);
  useEffect(() => { document.title = t('О студии · minders lab', 'About · minders lab'); }, [t]);
  const services = [
    [t('Корпоративные агенты и ассистенты', 'Enterprise agents and assistants'), t('Под конкретный внутренний процесс: документы, проверки, справки, заявки.', 'Built around a specific internal workflow: documents, checks, briefs, requests.')],
    [t('ИИ-нативные продукты', 'AI-native products'), t('От узкого прототипа до продукта, который выдерживает реальных пользователей.', 'From a narrow prototype to a product that holds up with real users.')],
    [t('Локальный инференс', 'Locally hosted inference'), t('Модели внутри периметра, выбор модели по задаче, компромисс качества, задержки и стоимости.', 'Models inside your perimeter, model choice per task, an explicit quality–latency–cost trade-off.')],
    [t('Обучение руководителей', 'Leadership training'), t('Программы, после которых руководитель понимает ИИ и отвечает за план внедрения.', 'Programmes after which a leader understands AI and owns an implementation plan.')]
  ];
  const directions = [
    { wm: 'atlas', to: ROUTES.request, v: t('Инженерная карта ИИ.', 'The engineering map of AI.') },
    { wm: 'learning', to: ROUTES.learning, v: t('ИИ для руководителей.', 'AI for leaders.') },
    { wm: 'astana', href: 'https://minders.kz', v: t('Сообщество в Астане.', 'Community in Astana.') }
  ];
  return (
    <div className={x.page}>
      <section className={`${x.pageHero} ${x.wrap}`}>
        <span className={`${x.mono} ${x.fade}`} style={{ ['--d' as string]: '0.05s' }}>{t('о студии', 'about the studio')}</span>
        <h1 className={x.mega} style={{ maxWidth: '14ch' }}>{t('Проектируем от процесса, ', 'We design around the workflow, ')}<span className={x.grad}>{t('проверяем оценками.', 'and prove it with evaluation.')}</span></h1>
        <p className={`${x.lead} ${x.fade}`}>{t('Одна задача, узкий прототип на реальных данных, решение по оценкам.', 'One task, a narrow prototype on real data, a decision based on evaluation.')}</p>
      </section>

      <section className={x.wrap}>
        <div className={x.split}>
          <div><span className={x.mono}>{t('что делаем', 'what we do')}</span><h2 className={x.h2}>{t('Какие задачи берём', 'The work we take on')}</h2></div>
          <div className={x.tiles}>{services.map(([k], i) => <div key={k} data-reveal="" style={{ ['--d' as string]: `${i * 0.06}s` }}><Icon name={(['agents', 'products', 'models', 'learning'] as const)[i]} size={36} /><h3 className={x.h3}>{k}</h3></div>)}</div>
        </div>

        <div className={x.split}>
          <div><span className={x.mono}>{t('команда', 'team')}</span><h2 className={x.h2}>{t('Кто мы', 'Who we are')}</h2></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            <p className={x.lead} data-reveal="">{t('Небольшая команда: продукт, дизайн, инженерия.', 'A small team: product, design, engineering.')}</p>
            <Link to={ROUTES.kanat} className={x.work} style={{ gridTemplateColumns: '120px minmax(0, 1fr) auto', alignItems: 'center', color: 'var(--fg)', padding: '24px 0' }} data-reveal="">
              <img src="/people/kanat-bazaraly.jpg" alt="" width={120} height={120} style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 16 }} />
              <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span className={x.workTitle}>{t('Қанат Базаралы', 'Kanat Bazaraly')}</span><span className={x.mono}>{t('основатель', 'founder')}</span></span>
              <span className={x.h3}>→</span>
            </Link>
            <TeamCards />
            <div className={x.tiles}>
              <div data-reveal=""><h3 className={x.h3}>{t('Инженерия', 'Engineering')}</h3></div>
              <div data-reveal=""><h3 className={x.h3}>{t('Дизайн', 'Design')}</h3></div>
            </div>
          </div>
        </div>

        <div className={x.split}>
          <div><span className={x.mono}>{t('направления', 'directions')}</span><h2 className={x.h2}>{t('Что ещё есть у minders', 'More from minders')}</h2></div>
          <div className={x.list}>
            {directions.map(d => {
              const inner = <><Wordmark second={d.wm} className={x.dirMark} /><p>{d.v}</p></>;
              return d.to
                ? <Link key={d.wm} to={d.to} className={x.listRow} style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.4fr)', color: 'var(--fg)' }} data-reveal="">{inner}</Link>
                : <a key={d.wm} href={d.href} target="_blank" rel="noopener" className={x.listRow} style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.4fr)', color: 'var(--fg)' }} data-reveal="">{inner}</a>;
            })}
          </div>
        </div>
      </section>

      <ContactBlock />
      <StudioFooter />
    </div>
  );
}
