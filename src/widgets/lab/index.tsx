import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { WORK, KIND_LABEL, RESOURCES, type Work, type WorkKind } from '@/entities/lab';
import s from '@/shared/ui/lab.module.css';

const KIND_CLASS: Record<WorkKind, string> = { studio: s.kindStudio, founder: s.kindFounder, product: s.kindProduct };

export function WorkCard({ w }: { w: Work }) {
  const { t, pick } = useLocale();
  const res = w.file ? RESOURCES.find(r => r.id === w.file) : undefined;
  return (
    <article className={s.workCard}>
      <div className={s.section} style={{ gap: 10 }}>
        <span className={`${s.kind} ${KIND_CLASS[w.kind]}`}>{pick(KIND_LABEL[w.kind])}</span>
        <h3 className={s.h3} style={{ fontSize: 19 }}>{pick(w.title)}</h3>
        <div className={s.row} style={{ gap: 14 }}>
          {w.link && (w.link.external ? <a href={w.link.to} className={s.link} target="_blank" rel="noopener">{pick(w.link.label)} ↗</a> : <Link to={w.link.to} className={s.link}>{pick(w.link.label)} →</Link>)}
          {res && <a href={res.file} className={s.link} target="_blank" rel="noopener">PDF ↗</a>}
        </div>
      </div>
      <dl className={s.facts}>
        <dt>{t('Задача', 'Problem')}</dt><dd>{pick(w.task)}</dd>
        <dt>{w.kind === 'founder' ? t('Что сделано', 'What was built') : t('Что сделали', 'What we built')}</dt><dd>{pick(w.built)}</dd>
        <dt>{t('Роль', 'Role')}</dt><dd>{pick(w.role)}</dd>
        <dt>{t('Стадия', 'Stage')}</dt><dd>{pick(w.stage)}</dd>
      </dl>
    </article>
  );
}

/** Избранные работы: сначала работы студии, затем — отдельно — опыт основателя. */
export function WorkList({ kinds = ['studio', 'founder'] }: { kinds?: WorkKind[] }) {
  const { t, pick } = useLocale();
  return (
    <div className={s.section} style={{ gap: 26 }}>
      {kinds.map(k => {
        const items = WORK.filter(w => w.kind === k);
        if (!items.length) return null;
        return (
          <div key={k} className={s.section} style={{ gap: 12 }}>
            <span className={s.kicker}>{pick(KIND_LABEL[k])}</span>
            {k === 'founder' && <p className={s.small} style={{ maxWidth: 720 }}>{t('Работы Қаната в национальной железнодорожной компании Казахстана. Это его профессиональный опыт, а не проекты или клиенты minders lab.', "Kanat's work at Kazakhstan's national railway company. This is his professional experience, not minders lab projects or clients.")}</p>}
            <div className={s.work}>{items.map(w => <WorkCard key={w.id} w={w} />)}</div>
          </div>
        );
      })}
    </div>
  );
}

export function ResourceList() {
  const { t, pick } = useLocale();
  return (
    <div className={s.grid2}>
      {RESOURCES.map(r => (
        <article key={r.id} className={s.res}>
          <div className={s.row} style={{ justifyContent: 'space-between' }}>
            <span className={s.ext}>pdf</span>
            {r.status === 'draft' && <span className={`${s.badge} ${s.draft}`}>{t('черновик на согласовании', 'draft for review')}</span>}
          </div>
          <h3 className={s.h3}>{pick(r.title)}</h3>
          <p className={s.text} style={{ fontSize: 13.5 }}>{pick(r.text)}</p>
          <div className={s.meta}><span>{r.lang}</span><span>PDF</span>{r.size && <span>{r.size}</span>}<span>{r.version}</span></div>
          <div className={s.row}>
            <a href={r.file} target="_blank" rel="noopener" className={s.ghost} style={{ padding: '8px 14px', fontSize: 13 }}>{t('Посмотреть PDF', 'View PDF')}</a>
            <a href={r.file} download className={s.cta} style={{ padding: '9px 15px', fontSize: 13 }}>{t('Скачать PDF', 'Download PDF')}</a>
          </div>
        </article>
      ))}
    </div>
  );
}

export const LINKEDIN = 'https://www.linkedin.com/in/kanat-bazaraly/';
export const TELEGRAM = 'https://t.me/+SoZBXVPxmp1mYjRi';

/** Контакт: проект студии и обращение к Қанату разведены. Только подтверждённые публичные каналы. */
export function ContactBlock() {
  const { t } = useLocale();
  return (
    <section className={s.split} id="contact">
      <div className={s.section} style={{ gap: 6 }}>
        <span className={s.kicker}>{t('контакт', 'contact')}</span>
        <h2 className={s.h2}>{t('Начнём с одного процесса и одной метрики', 'Start with one workflow and one metric')}</h2>
      </div>
      <div className={s.grid2}>
        <div className={s.section} style={{ gap: 8 }}>
          <h3 className={s.h3}>{t('Проект для студии', 'A project for the studio')}</h3>
          <p className={s.text} style={{ fontSize: 13.5 }}>{t('Корпоративный ассистент, работа с документами, локальные модели или обучение руководителей. Опишите процесс и что считать хорошим результатом.', 'An enterprise assistant, document workflows, locally hosted models or leadership training. Describe the workflow and what a good result looks like.')}</p>
          <a href={LINKEDIN} target="_blank" rel="noopener" className={s.cta} style={{ alignSelf: 'flex-start' }}>{t('Написать в LinkedIn', 'Message on LinkedIn')}</a>
        </div>
        <div className={s.section} style={{ gap: 8 }}>
          <h3 className={s.h3}>{t('Қанат: роль, партнёрство, выступление', 'Kanat: a role, partnership or talk')}</h3>
          <p className={s.text} style={{ fontSize: 13.5 }}>{t('Профиль, опыт и направления работы — на отдельной странице.', 'Profile, experience and focus areas are on a separate page.')}</p>
          <Link to="/about/kanat" className={s.ghost} style={{ alignSelf: 'flex-start' }}>{t('О Қанате', 'About Kanat')}</Link>
        </div>
      </div>
    </section>
  );
}
