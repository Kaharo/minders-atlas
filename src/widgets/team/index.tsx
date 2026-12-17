import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ShardAssembly } from '@/shared/ui/ShardAssembly';
import { PEOPLE, type Person } from '@/entities/lab/people';
import s from './team.module.css';

export const personPath = (id: string) => `/about/${id}`;

/** Портрет участника: мозаика в цветах бренда с инициалами. */
export function Avatar({ person, track, cols = 6, rows = 6 }: { person: Person; track?: 'self' | 'section' | 'intro'; cols?: number; rows?: number }) {
  return <div className={s.avatar}><ShardAssembly track={track} palette={person.palette} cols={cols} rows={rows} /><b aria-hidden="true">{person.initials}</b></div>;
}

/** Карточки команды: портрет, имя, роль. Каждая ведёт на резюме. */
export function TeamCards() {
  const { pick } = useLocale();
  return (
    <div className={s.grid}>
      {PEOPLE.map((p, i) => (
        <Link key={p.id} to={personPath(p.id)} className={s.card} data-reveal="" style={{ ['--d' as string]: `${i * 0.08}s` }}>
          <span className={s.pic}><Avatar person={p} /></span>
          <span><span className={s.name}>{pick(p.first)} {pick(p.last)}</span><br /><span className={s.role}>{pick(p.title).split(' · ')[0]}</span></span>
        </Link>
      ))}
    </div>
  );
}
