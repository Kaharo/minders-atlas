import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { LabFooter, CONTACT } from '@/shared/ui/LabFooter';
import s from '@/shared/ui/lab.module.css';

/** Пробел в содержании: показывается жёлтой меткой, пока владелец не заполнит. */
const Todo = ({ children }: { children: string }) => <span className={s.todo}>{children}</span>;

/** О minders lab: что делаем, направления, практика (по презентации портфеля), команда, контакты. */
export function AboutPage() {
  const { t } = useLocale();
  useEffect(() => { document.title = t('О нас · minders lab', 'About · minders lab'); }, [t]);

  const directions = [
    { wm: 'atlas', to: ROUTES.request, v: t('Открытая карта ИИ-систем и ежедневный Пульс отрасли. Общий язык для руководителей и инженеров.', 'An open map of AI systems and a daily industry Pulse. A shared language for leaders and engineers.') },
    { wm: 'learning', to: ROUTES.learning, v: t('Программы для руководителей и команд: от устройства моделей до пилота и плана внедрения.', 'Programmes for leaders and teams: from how models work to a pilot and an implementation plan.') },
    { wm: 'astana', href: CONTACT.site, v: t('Сообщество в Астане, где ИИ становится поводом встретиться, поговорить и сделать что-то вместе.', 'A community in Astana where AI is a reason to meet, talk and build together.') }
  ];

  // По презентации «Портфель ИИ-проектов», 1 декабря 2026. Названия заказчика и внутренние показатели не публикуем без согласования.
  const portfolio = [
    { n: 3, k: t('Платформы', 'Platforms') },
    { n: 6, k: t('ИИ-ассистенты', 'AI assistants') },
    { n: 11, k: t('ИИ-эксперты', 'AI experts') },
    { n: 5, k: t('Аналитика и отчётность', 'Analytics and reporting') },
    { n: 3, k: t('Иные проекты', 'Other projects') }
  ];
  const cases = [
    { k: t('Корпоративная платформа для языковых моделей', 'A corporate platform for language models'), v: t('Письма, приказы, протоколы и презентации во внутреннем контуре. Модель выбирается под задачу.', 'Letters, orders, minutes and presentations inside the corporate perimeter. The model is chosen per task.') },
    { k: t('Инструменты для казахского языка', 'Tools for the Kazakh language'), v: t('Прикладное исследование: продолжение текста, распознавание речи и изображений, перевод документов на трёх языках.', 'Applied research: text completion, speech and image recognition, document translation across three languages.') },
    { k: t('ИИ-эксперты для совета директоров', 'AI experts for the board'), v: t('Экспертиза материалов к заседаниям: корпоративное управление, ИТ, кадры, финансы.', 'Reviewing board materials: governance, IT, HR, finance.') },
    { k: t('Проверка закупочной документации', 'Procurement document checks'), v: t('Ассистент сверяет технические спецификации с требованиями и подсвечивает замечания.', 'An assistant checks technical specifications against requirements and highlights issues.') },
    { k: t('Ассистент поездной бригады', 'A train crew assistant'), v: t('Ответы на вопросы проводников со ссылкой на пункт нормативного документа, на казахском и русском.', 'Answers for train staff with a reference to the regulation clause, in Kazakh and Russian.') },
    { k: t('Процессы и техническая документация', 'Processes and technical documentation'), v: t('BPMN-схемы по описанию процесса, черновики ТЗ по ГОСТ 34.602, расшифровка совещаний.', 'BPMN diagrams from a process description, draft specifications to GOST 34.602, meeting transcription.') }
  ];

  return (
    <div className={s.page}>
      <section className={s.hero}>
        <span className={s.kicker}>{t('о нас', 'about')}</span>
        <h1 className={s.display}>{t('Помогаем организациям внедрять ИИ', 'We help organisations adopt AI')} <span className={s.grad}>{t('осознанно', 'deliberately')}</span></h1>
        <p className={s.lead}>{t('minders lab соединяет три вещи: понимание технологии, обучение людей и работающие сервисы. Мы начинаем с одного процесса и одной метрики и доводим до результата, за который отвечает руководитель.', 'minders lab brings together three things: understanding the technology, teaching people, and working services. We start with one process and one metric and see it through to a result the leader owns.')}</p>
      </section>

      <section className={s.section}>
        <h2 className={s.h2}>{t('Направления', 'Directions')}</h2>
        <div className={s.grid3}>
          {directions.map(d => {
            const inner = <><img src={`/brand/minders-${d.wm}-inline.svg`} alt={`minders ${d.wm}`} className={s.wm} /><span className={s.text}>{d.v}</span></>;
            return d.to ? <Link key={d.wm} to={d.to} className={s.card}>{inner}</Link> : <a key={d.wm} href={d.href} target="_blank" rel="noopener" className={s.card}>{inner}</a>;
          })}
        </div>
      </section>

      <section className={s.card}>
        <div className={s.sectionHead}>
          <h2 className={s.h2}>{t('Практика: портфель из 28 ИИ-проектов', 'Practice: a portfolio of 28 AI projects')}</h2>
          <Todo>{t('Уточнить: называем ли заказчика и показатели использования', 'To confirm: can we name the client and usage figures')}</Todo>
        </div>
        <p className={s.text}>{t('Команда ведёт портфель ИИ-проектов крупной транспортной компании Казахстана: от платформ и ассистентов до экспертных систем и аналитики. Ниже — распределение проектов по направлениям и примеры задач.', 'The team runs an AI portfolio for a major Kazakhstan transport company, from platforms and assistants to expert systems and analytics. Below are the projects by direction and examples of the work.')}</p>
        <div className={s.grid4} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))' }}>
          {portfolio.map(p => <div key={p.k} className={s.tile}><span className={s.num}>{p.n}</span><span className={s.small}>{p.k}</span></div>)}
        </div>
        <div className={s.grid3}>
          {cases.map(c => <div key={c.k} className={s.tile}><span className={s.h3}>{c.k}</span><span className={s.text} style={{ fontSize: 13 }}>{c.v}</span></div>)}
        </div>
      </section>

      <section className={s.section}>
        <div className={s.sectionHead}>
          <h2 className={s.h2}>{t('Команда', 'Team')}</h2>
          <Todo>{t('Добавить участников команды: фото, роль, 1–2 строки', 'Add team members: photo, role, 1–2 lines')}</Todo>
        </div>
        <div className={s.grid3}>
          <div className={s.card}>
            <span className={s.row}><span style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--grad)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 18 }}>ҚБ</span>
              <span><span className={s.h3} style={{ display: 'block' }}>Қанат Базаралы</span><span className={s.small}>{t('основатель minders lab', 'founder of minders lab')}</span></span></span>
            <p className={s.text} style={{ fontSize: 13 }}>{t('MBA и Fulbright Scholar с бэкграундом в информационных системах. Основатель minders astana и Bolzhau Tech. Исследует, как ИИ может лучше понимать контекст и помогать людям делать сложные вещи понятнее.', 'MBA and Fulbright Scholar with a background in information systems. Founder of minders astana and Bolzhau Tech. Explores how AI can understand context better and help people make complex things clearer.')}</p>
            <a className={s.link} href="https://www.linkedin.com/in/kanat-bazaraly/" target="_blank" rel="noopener">LinkedIn ↗</a>
          </div>
          {[1, 2].map(i => (
            <div key={i} className={s.card} style={{ borderStyle: 'dashed', boxShadow: 'none', background: 'rgba(255,255,255,0.4)' }}>
              <span className={s.row}><span style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(14,18,48,0.06)' }} /><span><span className={s.h3} style={{ display: 'block' }}>{t('Участник команды', 'Team member')}</span><span className={s.small}>{t('роль', 'role')}</span></span></span>
              <Todo>{t('заполнить', 'to fill')}</Todo>
            </div>
          ))}
        </div>
      </section>

      <section className={s.card} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className={s.section} style={{ gap: 6 }}>
          <h2 className={s.h2}>{t('Контакты', 'Contacts')}</h2>
          <span className={s.text}>{t('Астана, Казахстан · ', 'Astana, Kazakhstan · ')}<Todo>{t('добавить рабочий email', 'add a work email')}</Todo></span>
        </div>
        <a href={CONTACT.telegram} target="_blank" rel="noopener" className={s.cta}>{t('Написать в Telegram', 'Message us on Telegram')}</a>
      </section>
      <LabFooter />
    </div>
  );
}
