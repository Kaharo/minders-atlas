import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { WORK, KIND_LABEL, RESOURCES, type Work, type WorkKind } from '@/entities/lab';
import { DotField } from '@/shared/ui/DotField';
import x from '@/shared/ui/studio.module.css';

export const LINKEDIN = 'https://www.linkedin.com/in/kanat-bazaraly/';
export const TELEGRAM = 'https://t.me/+SoZBXVPxmp1mYjRi';

/** Работа: номер и тип мелко, название крупно, одна строка сути. Детали — по кнопке «Подробнее». */
export function WorkCard({ w, n }: { w: Work; n?: number }) {
  const { t, pick } = useLocale();
  const res = w.file ? RESOURCES.find(r => r.id === w.file) : undefined;
  return (
    <article className={x.work} data-reveal="">
      <div className={x.workMeta}>
        <span className={x.workNo}>{n !== undefined ? String(n).padStart(2, '0') : '—'}</span>
        <span className={`${x.tag} ${w.kind === 'founder' ? x.tagFounder : ''}`}>{pick(KIND_LABEL[w.kind])}</span>
      </div>
      <h3 className={x.workTitle}>{pick(w.title)}</h3>
      <p className={x.workSum}>{pick(w.summary)}</p>
      <div className={x.workLinks}>
        {w.link && (w.link.external
          ? <a href={w.link.to} className={x.ulink} target="_blank" rel="noopener">{pick(w.link.label)} ↗</a>
          : <Link to={w.link.to} className={x.ulink}>{pick(w.link.label)} →</Link>)}
        {res && <a href={res.file} className={x.ulink} target="_blank" rel="noopener">PDF ↗</a>}
      </div>
      <details className={x.more}>
        <summary>{t('Подробнее', 'Details')}</summary>
        <dl className={x.facts}>
          <div><dt>{t('Задача', 'Problem')}</dt><dd>{pick(w.task)}</dd></div>
          <div><dt>{w.kind === 'founder' ? t('Что сделано', 'What was built') : t('Что сделали', 'What we built')}</dt><dd>{pick(w.built)}</dd></div>
          <div><dt>{t('Роль', 'Role')}</dt><dd>{pick(w.role)}</dd></div>
          <div><dt>{t('Стадия', 'Stage')}</dt><dd>{pick(w.stage)}</dd></div>
        </dl>
      </details>
    </article>
  );
}

/** Избранные работы: сначала работы студии, затем — отдельно и с пояснением — опыт основателя у работодателя. */
export function WorkList({ kinds = ['studio', 'founder'] }: { kinds?: WorkKind[] }) {
  const { t, pick } = useLocale();
  let n = 0;
  return (
    <div>
      {kinds.map(k => {
        const items = WORK.filter(w => w.kind === k);
        if (!items.length) return null;
        return (
          <div key={k} className={x.group}>
            <div className={x.groupHead}>
              <span className={x.mono}>{pick(KIND_LABEL[k])}</span>
              {k === 'founder' && <p className={x.note}>{t('Работы Қаната в национальной железнодорожной компании Казахстана. Это его профессиональный опыт, а не проекты или клиенты minders lab.', "Kanat's work at Kazakhstan's national railway company. This is his professional experience, not minders lab projects or clients.")}</p>}
            </div>
            {items.map(w => <WorkCard key={w.id} w={w} n={++n} />)}
          </div>
        );
      })}
    </div>
  );
}

/** Материалы как обложки документов. */
export function ResourceList() {
  const { t, pick } = useLocale();
  return (
    <div className={x.docs}>
      {RESOURCES.map((r, i) => (
        <article key={r.id} className={x.doc} data-reveal="" style={{ ['--d' as string]: `${i * 0.08}s` }}>
          <div className={x.cover}>
            <DotField pitch={16} tone="dark" />
            <div className={x.row} style={{ justifyContent: 'space-between' }}>
              <span className={x.pill}>PDF · {r.lang}</span>
              {r.status === 'draft' && <span className={x.pill}>{t('черновик', 'draft')}</span>}
            </div>
            <span className={x.coverTitle}>{pick(r.title)}</span>
          </div>
          <div className={x.docBody}>
            <p className={x.body} style={{ fontSize: 14.5 }}>{pick(r.text)}</p>
            <div className={x.meta}>{r.size && <span>{r.size}</span>}<span>{r.version}</span></div>
            <div className={x.row} style={{ gap: 20, marginTop: 4 }}>
              <a href={r.file} target="_blank" rel="noopener" className={x.ulink}>{t('Открыть', 'View')} ↗</a>
              <a href={r.file} download className={x.ulink}>{t('Скачать', 'Download')} ↓</a>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

/** Контакт: проект студии и обращение к Қанату разведены. Только подтверждённые публичные каналы. */
export function ContactBlock() {
  const { t } = useLocale();
  return (
    <section className={`${x.sec} ${x.wrap}`} id="contact" style={{ scrollMarginTop: 80 }}>
      <div className={x.contact}>
        <span className={x.mono}>{t('контакт', 'contact')}</span>
        <h2 className={x.mega} style={{ maxWidth: '12ch' }} data-reveal="">{t('Начнём с одного процесса ', 'Start with one workflow ')}<span className={x.grad}>{t('и одной метрики.', 'and one metric.')}</span></h2>
        <div className={x.contactGrid}>
          <div className={x.contactCell} data-reveal="">
            <h3 className={x.h3}>{t('Проект для студии', 'A project for the studio')}</h3>
            <p className={x.body}>{t('Корпоративный ассистент, работа с документами, локальные модели или обучение руководителей. Опишите процесс и что считать хорошим результатом.', 'An enterprise assistant, document workflows, locally hosted models or leadership training. Describe the workflow and what a good result looks like.')}</p>
            <a href={LINKEDIN} target="_blank" rel="noopener" className={x.btn}>{t('Написать в LinkedIn', 'Message on LinkedIn')} <span className={x.arr}>↗</span></a>
          </div>
          <div className={x.contactCell} data-reveal="" style={{ ['--d' as string]: '0.1s' }}>
            <h3 className={x.h3}>{t('Қанат: роль, партнёрство, выступление', 'Kanat: a role, partnership or talk')}</h3>
            <p className={x.body}>{t('Профиль, опыт и направления работы — на отдельной странице.', 'Profile, experience and focus areas are on a separate page.')}</p>
            <Link to="/about/kanat" className={x.btnLine}>{t('О Қанате', 'About Kanat')} <span>→</span></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Подвал студии: колонки ссылок и знак на всю ширину. */
export function StudioFooter() {
  const { t } = useLocale();
  return (
    <footer className={`${x.footer} ${x.wrap}`}>
      <div className={x.footCols}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h4>minders lab</h4>
          <p className={x.body} style={{ maxWidth: '26em', fontSize: 14.5 }}>{t('Студия ИИ-инженерии из Астаны: корпоративные агенты, ИИ-нативные продукты и локальный инференс.', 'An AI engineering studio from Astana: enterprise agents, AI-native products and locally hosted inference.')}</p>
        </div>
        <div><h4>{t('Студия', 'Studio')}</h4><ul>
          <li><Link to="/#work">{t('Работы', 'Work')}</Link></li>
          <li><Link to="/about">{t('О студии', 'About')}</Link></li>
          <li><Link to="/about/kanat">{t('Қанат Базаралы', 'Kanat Bazaraly')}</Link></li>
        </ul></div>
        <div><h4>{t('Направления', 'Directions')}</h4><ul>
          <li><Link to="/atlas/example">Atlas</Link></li>
          <li><Link to="/learning">{t('Обучение', 'Learning')}</Link></li>
          <li><a href="https://minders.kz" target="_blank" rel="noopener">minders astana ↗</a></li>
        </ul></div>
        <div><h4>{t('Связь', 'Connect')}</h4><ul>
          <li><a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn ↗</a></li>
          <li><a href={TELEGRAM} target="_blank" rel="noopener">Telegram ↗</a></li>
        </ul></div>
      </div>
      <img src="/brand/minders-lab-inline.svg" alt="minders lab" className={x.footMark} width={2254} height={321} loading="lazy" />
      <div className={x.footBase}><span>© 2026 minders lab</span><span>minderslab.com · {t('Астана', 'Astana')}</span></div>
    </footer>
  );
}
