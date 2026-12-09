import { ShardAssembly } from './ShardAssembly';
import { Icon, type IconName } from './icons';
import s from './mosaic.module.css';

/** Палитры осколков для продуктов: картинка разноцветная, у каждого продукта своя гамма. */
export const PALETTE: Record<string, string[]> = {
  atlas: ['#365CF5', '#239DE9', '#2BB3A8', '#7650F5', '#365CF5'],
  learning: ['#F5B83D', '#F07A3A', '#E9456F', '#B04BD8', '#7650F5'],
  community: ['#2BB3A8', '#239DE9', '#7650F5', '#E9456F', '#F5B83D'],
  lab: ['#7650F5', '#E9456F', '#F5B83D', '#2BB3A8', '#239DE9', '#365CF5']
};

/** Осколки собираются в картинку, поверх неё проявляются иконка и название. */
export function Mosaic({ id, icon, name, replay = 0, track, className, big, auto }: { id: string; icon: IconName; name: string; replay?: number; track?: 'self' | 'section' | 'intro'; className?: string; big?: boolean; auto?: boolean }) {
  return (
    <div className={`${s.box} ${big ? s.big : ''} ${className ?? ''}`}>
      <ShardAssembly className={s.canvas} palette={PALETTE[id] ?? PALETTE.lab} replay={replay} track={auto ? 'intro' : track} cols={big ? 9 : 8} rows={big ? 8 : 6} tone="dark" />
      <div key={replay} className={`${s.badge} ${auto ? s.auto : ''}`} aria-hidden="true" {...(auto ? {} : { 'data-reveal': '', style: { ['--d' as string]: '1s' } })}>
        <span className={s.icon}><Icon name={icon} size={big ? 40 : 30} white /></span>
        <span className={s.name}>{name}</span>
      </div>
    </div>
  );
}
