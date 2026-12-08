import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { LabFooter } from '@/shared/ui/LabFooter';
import { PROGRAMS, BLOCK_COLOR, useAccess } from '@/entities/learning';
import { ResourceList } from '@/widgets/lab';
import s from '@/shared/ui/lab.module.css';

/** Каталог программ minders learning. */
export function LearningPage() {
  const { t, pick } = useLocale();
  const { access } = useAccess();
  useEffect(() => { document.title = t('Обучение · minders lab', 'Learning · minders lab'); }, [t]);
  return (
    <div className={s.page}>
      <section className={s.hero}>
        <img src="/brand/minders-learning-inline.svg" alt="minders learning" className={s.wm} style={{ height: 30 }} />
        <h1 className={s.display}>{t('Обучение ИИ', 'AI training')} <span className={s.grad}>{t('для руководителей и команд', 'for leaders and teams')}</span></h1>
        <p className={s.lead}>{t('Практические программы: от устройства моделей до пилота на данных вашей организации. Описание программ открыто всем, материалы занятий — участникам по персональной ссылке.', 'Practical programmes, from how models work to a pilot on your own data. Programme descriptions are open to all; session materials are for participants via a personal link.')}</p>
      </section>
      <section className={s.grid2}>
        {PROGRAMS.map(p => {
          const role = access?.programs[p.id];
          const ready = p.modules.filter(m => m.status === 'ready').length;
          return (
            <Link key={p.id} to={ROUTES.program(p.id)} className={s.card}>
              <span className={s.row} style={{ justifyContent: 'space-between' }}>
                <span className={s.kicker}>{pick(p.audience)}</span>
                {role && <span className={`${s.badge} ${s.ready}`}>{role === 'instructor' ? t('вы преподаватель', 'you teach') : t('вы участник', 'you are enrolled')}</span>}
              </span>
              <h2 className={s.h1} style={{ fontSize: 30 }}>{pick(p.title)}</h2>
              <p className={s.text}>{pick(p.lead)}</p>
              <span className={s.small}>{pick(p.format)}</span>
              <div className={s.chips}>{p.blocks.map(b => <span key={b.id} className={s.chip}><i className={s.dot} style={{ background: BLOCK_COLOR[b.id] }} />{pick(b.title)}</span>)}</div>
              <span className={s.row} style={{ justifyContent: 'space-between', marginTop: 'auto' }}>
                <span className={s.small}>{t(`Готово занятий: ${ready} из ${p.modules.length}`, `Sessions ready: ${ready} of ${p.modules.length}`)}</span>
                <span className={s.link}>{t('Программа →', 'Programme →')}</span>
              </span>
            </Link>
          );
        })}
        <div className={s.card} style={{ borderStyle: 'dashed', boxShadow: 'none', background: 'rgba(255,255,255,0.4)' }}>
          <span className={s.kicker}>{t('скоро', 'coming')}</span>
          <h2 className={s.h3}>{t('Программы для команд', 'Programmes for teams')}</h2>
          <p className={s.text}>{t('Групповые форматы и другие новые технологии появятся здесь же.', 'Group formats and other new technologies will appear here.')}</p>
        </div>
      </section>
      <section className={s.section}>
        <h2 className={s.h2}>{t('Материалы', 'Resources')}</h2>
        <ResourceList />
      </section>
      <LabFooter />
    </div>
  );
}
