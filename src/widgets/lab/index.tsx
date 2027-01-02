import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { WORK, KIND_LABEL, RESOURCES, type Work, type WorkKind } from '@/entities/lab';
import { DotField } from '@/shared/ui/DotField';
import { Wordmark } from '@/shared/ui/Wordmark';
import { Mosaic } from '@/shared/ui/Mosaic';
import type { IconName } from '@/shared/ui/icons';
import { DIRECTIONS } from '@/entities/lab/portfolio';
import { PEOPLE } from '@/entities/lab/people';
import { openAtlas } from '@/widgets/atlas-window';
import x from '@/shared/ui/studio.module.css';

/** Картинка работы студии: палитра осколков, иконка и имя продукта внутри. */
const ART: Record<string, { icon: IconName; name: string }> = { atlas: { icon: 'atlas', name: 'atlas' }, 'ai-literacy': { icon: 'learning', name: 'learning' } };
export function WorkArt({ id, className, big, auto, replay }: { id: string; className?: string; big?: boolean; auto?: boolean; replay?: number }) {
  const a = ART[id] ?? { icon: 'lab' as IconName, name: 'lab' };
  return <Mosaic id={a.name} icon={a.icon} name={`minders ${a.name}`} className={className} big={big} auto={auto} replay={replay} />;
}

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

/** Материалы: обложка, название, две ссылки. */
export function ResourceList() {
  const { t, pick } = useLocale();
  return (
    <div className={x.docs}>
      {RESOURCES.map((r, i) => (
        <article key={r.id} className={x.doc} data-reveal="" style={{ ['--d' as string]: `${i * 0.08}s` }}>
          <div className={x.cover}>
            <DotField pitch={16} tone="dark" />
            <span className={x.pill}>PDF</span>
            <span className={x.coverTitle}>{pick(r.title)}</span>
          </div>
          <div className={x.docBody}>
            <div className={x.row} style={{ gap: 20 }}>
              <a href={r.file} target="_blank" rel="noopener" className={x.ulink}>{t('Открыть', 'View')} ↗</a>
              <a href={r.file} download className={x.ulink}>{t('Скачать', 'Download')} ↓</a>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

/** Контакт: одна фраза и одна кнопка. Только подтверждённые публичные каналы. */
export function ContactBlock() {
  const { t } = useLocale();
  return (
    <section className={`${x.sec} ${x.wrap}`} id="contact" style={{ scrollMarginTop: 80 }}>
      <div className={x.contact}>
        <h2 className={x.mega} style={{ maxWidth: '11ch' }} data-reveal="">{t('Начнём с одного ', 'Start with one ')}<span className={x.grad}>{t('процесса.', 'workflow.')}</span></h2>
        <div className={x.row} data-reveal="">
          <a href={LINKEDIN} target="_blank" rel="noopener" className={x.btn}>LinkedIn <span className={x.arr}>↗</span></a>
          <a href={TELEGRAM} target="_blank" rel="noopener" className={x.btnLine}>Telegram</a>
        </div>
        <p className={x.note} data-reveal="">{t('Telegram — сообщество minders', 'Telegram is the minders community')}</p>
      </div>
    </section>
  );
}

/** Подвал: одна строка ссылок и логотип во всю ширину. */
export function StudioFooter() {
  const { t, pick } = useLocale();
  return (
    <footer className={`${x.footer} ${x.wrap}`}>
      <nav className={x.footCols2}>
        <div>
          <h4>{t('Наша экспертиза', 'Our expertise')}</h4>
          {DIRECTIONS.map(g => <Link key={g.id} to={`/products/${g.id}`}>{pick(g.title)}</Link>)}
        </div>
        <div>
          <h4>{t('Продукты', 'Products')}</h4>
          <a href="/atlas/example" onClick={e => { e.preventDefault(); openAtlas(); }}>Atlas</a>
          <Link to="/learning">Learning</Link>
          <a href="https://minders.kz" target="_blank" rel="noopener">Community ↗</a>
          <Link to="/products">{t('Все продукты', 'All products')}</Link>
        </div>
        <div>
          <h4>{t('О нас', 'About')}</h4>
          <Link to="/about">{t('Студия', 'Studio')}</Link>
          <Link to="/about/kanat">{t('Қанат Базаралы', 'Kanat Bazaraly')}</Link>
          {PEOPLE.map(p => <Link key={p.id} to={`/about/${p.id}`}>{pick(p.first)} {pick(p.last)}</Link>)}
        </div>
        <div>
          <h4>{t('Контакты', 'Contact')}</h4>
          <a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn ↗</a>
          <a href={TELEGRAM} target="_blank" rel="noopener">Telegram ↗</a>
          <small>{t('сообщество minders', 'minders community')}</small>
        </div>
      </nav>
      <Wordmark className={x.footMark} />
      <div className={x.footBase}><span>© 2026 minders lab</span><span>{t('Астана', 'Astana')}</span></div>
    </footer>
  );
}
