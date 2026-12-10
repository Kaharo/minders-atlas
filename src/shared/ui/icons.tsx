/** Линейные иконки 24×24 (обводка 2px). Один набор для SVG на странице и для холста в ShardWord. */
export const ICONS = {
  atlas: 'M12 3 3 7.5l9 4.5 9-4.5L12 3Z M3 12l9 4.5 9-4.5 M3 16.5 12 21l9-4.5',
  learning: 'M2 9.5 12 4.5l10 5-10 5-10-5Z M6 11.5v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5 M22 9.5v6',
  lab: 'M9 3h6 M10 3v6l-5.5 9.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3 M7.2 15h9.6',
  agents: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z M8.5 12h.01 M12 12h.01 M15.5 12h.01',
  products: 'M12 2.5 20.5 7v10L12 21.5 3.5 17V7L12 2.5Z M3.5 7 12 11.5 20.5 7 M12 11.5v10',
  models: 'M7 7h10v10H7z M10 10h4v4h-4z M9.5 2.5v3 M14.5 2.5v3 M9.5 18.5v3 M14.5 18.5v3 M2.5 9.5h3 M2.5 14.5h3 M18.5 9.5h3 M18.5 14.5h3',
  documents: 'M14 3H6v18h12V7l-4-4Z M14 3v4h4 M9 12.5h6 M9 16.5h6',
  process: 'M5 6h.01 M5 12h.01 M5 18h.01 M9 6h10 M9 12h10 M9 18h10',
  prototype: 'M14.5 4.5 19.5 9.5 9 20H4v-5L14.5 4.5Z M12.5 6.5l5 5',
  evaluation: 'M4 20V10 M10 20V4 M16 20v-7 M21 20H3',
  community: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z M2.5 20a6.5 6.5 0 0 1 13 0 M16 4.3a3.5 3.5 0 0 1 0 6.4 M18 14a6.5 6.5 0 0 1 3.5 6',
  profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M4 21a8 8 0 0 1 16 0',
  pages: 'M8 7V3h9l4 4v10h-4 M3 7h10l4 4v10H3V7Z M13 7v4h4'
} as const;
export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 28, className, white }: { name: IconName; size?: number; className?: string; white?: boolean }) {
  const id = `ig-${name}`;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <defs><linearGradient id={id} x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#7650F5" /><stop offset="0.5" stopColor="#365CF5" /><stop offset="1" stopColor="#239DE9" />
      </linearGradient></defs>
      <path d={ICONS[name]} stroke={white ? '#fff' : `url(#${id})`} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
