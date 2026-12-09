import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { Pill, PillGroup, PillLink } from '@/shared/ui';
import { SECTIONS, SECTION_LABEL } from '@/entities/atlas-entry';
import { userApi, useSession } from '@/entities/user';
import { AtlasSearch } from '@/features/atlas-search';
import { GuideButton } from '@/features/guide';
import { Wordmark } from '@/shared/ui/Wordmark';
import { openAtlas, isEmbedded } from '@/widgets/atlas-window';
import s from './Header.module.css';

/** Шапка minders lab. Разделы атласа и поиск по нему появляются только внутри Atlas. */
export function Header() {
  const { locale, setLocale, t } = useLocale();
  const { pathname } = useLocation();
  const { user, setUser } = useSession();
  const li = locale === 'en' ? 1 : 0;
  const inAtlas = pathname.startsWith('/atlas') || pathname.startsWith('/glossary') || pathname.startsWith('/pulse');
  const embedded = isEmbedded();
  const [menu, setMenu] = useState(false);
  useEffect(() => { setMenu(false); }, [pathname]);
  useEffect(() => { if (!menu) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [menu]);
  const items: [string, string, boolean?][] = [
    ['/#services', t('Наша экспертиза', 'Our expertise')],
    [ROUTES.products, t('Продукты', 'Products')],
    [ROUTES.learning, t('Обучение', 'Learning')],
    ['atlas', 'Atlas'],
    [ROUTES.about, t('О нас', 'About')]
  ];
  const studio = pathname === ROUTES.home || pathname.startsWith('/about') || pathname.startsWith('/work') || pathname.startsWith('/products');
  return (
    <header className={`${s.header} ${studio ? s.bar : ''}`}>
      {!embedded && <NavLink to={ROUTES.home} className={s.brand} aria-label="minders lab">
        <Wordmark className={s.wordmark} />
      </NavLink>}
      {!embedded && <span className={s.div} />}
      <div className={s.scroll}>
        {inAtlas && <PillGroup>
          <PillLink to={ROUTES.request}>{t('Пример', 'Example')}</PillLink>
          {SECTIONS.map(x => <PillLink key={x} to={ROUTES.atlas(x)}>{SECTION_LABEL[x][li]}</PillLink>)}
          <PillLink to={ROUTES.pulse}>{t('Пульс', 'Pulse')}</PillLink>
        </PillGroup>}
      </div>
      <span className={s.spacer} />
      {inAtlas && <AtlasSearch />}
      {inAtlas && <span className={s.hideSm}><GuideButton /></span>}
      <span className={s.lang}><PillGroup>
        <Pill on={locale === 'ru'} onClick={() => setLocale('ru')}>RU</Pill>
        <Pill on={locale === 'en'} onClick={() => setLocale('en')}>EN</Pill>
      </PillGroup></span>
      {!embedded && <button type="button" className={`${s.burger} ${menu ? s.burgerOn : ''}`} onClick={() => setMenu(v => !v)} aria-expanded={menu} aria-label={t('Меню', 'Menu')}><i /><i /></button>}
      {menu && <div className={s.menu} onClick={() => setMenu(false)}>
        <nav className={s.menuNav} onClick={e => e.stopPropagation()}>
          {items.map(([to, label, sub], i) => to === 'atlas'
            ? <a key={label} href={ROUTES.request} className={s.menuLink} style={{ ['--i' as string]: i }} onClick={e => { e.preventDefault(); setMenu(false); openAtlas(); }}><span>{String(i + 1).padStart(2, '0')}</span>{label}</a>
            : <NavLink key={label} to={to} className={`${s.menuLink} ${sub ? s.menuSub : ''}`} style={{ ['--i' as string]: i }} onClick={() => setMenu(false)}>{!sub && <span>{String(i + 1).padStart(2, '0')}</span>}{label}</NavLink>)}
        </nav>
      </div>}
      {user && <span className={`${s.user} ${s.hideSm}`} title={user.email}>
        <span className={s.uname}>{user.name || user.email}</span>
        <button type="button" className={s.out} onClick={async () => { await userApi.logout(); setUser(null); }}>{t('выйти', 'sign out')}</button>
      </span>}
    </header>
  );
}
