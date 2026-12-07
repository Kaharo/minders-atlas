import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import s from './lab.module.css';

export const CONTACT = { telegram: 'https://t.me/+SoZBXVPxmp1mYjRi', site: 'https://minders.kz' };

export function LabFooter() {
  const { t } = useLocale();
  return (
    <footer className={s.footer}>
      <span>© 2026 minders lab · minderslab.com</span>
      <span className={s.row} style={{ gap: 16 }}>
        <Link to="/atlas/example">Atlas</Link>
        <Link to="/atlas/about">{t('Об Atlas', 'About Atlas')}</Link>
        <Link to="/learning">{t('Обучение', 'Learning')}</Link>
        <Link to="/about">{t('О нас', 'About')}</Link>
        <a href={CONTACT.telegram} target="_blank" rel="noopener">Telegram ↗</a>
      </span>
    </footer>
  );
}
