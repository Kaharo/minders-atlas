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
  const studio = pathname === ROUTES.home || pathname.startsWith('/about') || pathname.startsWith('/work') || pathname.startsWith('/products');
  const nav = (to: string, label: string, on: boolean, live?: boolean) =>
    <NavLink to={to} className={`${s.navLink} ${on ? s.navOn : ''}`}>{live && <span className={s.live} />}{label}</NavLink>;
  return (
    <header className={`${s.header} ${studio ? s.bar : ''}`}>
      {!embedded && <NavLink to={ROUTES.home} className={s.brand} aria-label="minders lab">
        <Wordmark className={s.wordmark} />
      </NavLink>}
      {!embedded && <span className={s.div} />}
      <div className={s.scroll}>
        {!embedded && <nav className={s.nav}>
          {nav('/#services', t('Услуги', 'Services'), false)}
          {nav(ROUTES.products, t('Продукты', 'Products'), pathname.startsWith('/products') || pathname.startsWith('/work'))}
          {nav(ROUTES.learning, t('Обучение', 'Learning'), pathname.startsWith('/learning') || pathname.startsWith('/join'))}
          {studio
            ? <a href={ROUTES.request} className={s.navLink} onClick={e => { e.preventDefault(); openAtlas(); }}>Atlas</a>
            : nav(ROUTES.request, 'Atlas', inAtlas || pathname.startsWith('/pulse'))}
          {nav(ROUTES.about, t('О нас', 'About'), pathname.startsWith(ROUTES.about))}
        </nav>}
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
      {user && <span className={`${s.user} ${s.hideSm}`} title={user.email}>
        <span className={s.uname}>{user.name || user.email}</span>
        <button type="button" className={s.out} onClick={async () => { await userApi.logout(); setUser(null); }}>{t('выйти', 'sign out')}</button>
      </span>}
    </header>
  );
}
