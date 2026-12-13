import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { useLoad } from '@/shared/lib/useLoad';
import { useSession } from '@/entities/user';
import { Wordmark } from '@/shared/ui/Wordmark';
import { getProgram, learningApi } from '@/entities/learning';
import s from '@/shared/ui/lab.module.css';

/**
 * Персональная ссылка-приглашение. Открытие страницы ничего не тратит (превью в мессенджерах безопасны):
 * приглашение принимается кнопкой, после чего ссылка привязана к аккаунту и больше не работает.
 */
export function JoinPage() {
  const { token = '' } = useParams();
  const { t, pick } = useLocale();
  const { setUser } = useSession();
  const nav = useNavigate();
  const peek = useLoad(`invite:${token}`, () => learningApi.peekInvite(token));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => { document.title = t('Приглашение · minders lab', 'Invitation · minders lab'); }, [t]);
  const p = getProgram(peek.data?.program);
  const accept = async () => {
    setBusy(true); setErr(null);
    try {
      const r = await learningApi.acceptInvite(token);
      setUser(r.user);
      nav(ROUTES.program(r.program), { replace: true });
    } catch (e) { setErr((e as Error).message); setBusy(false); }
  };
  const status = peek.data?.status;
  const closed = status && status !== 'active';
  return (
    <div className={s.page} style={{ maxWidth: 620 }}>
      <section className={s.card} style={{ marginTop: 40, gap: 16, padding: 30 }}>
        <Wordmark second="learning" className={s.wm} />
        {peek.loading ? <span className={s.small}>…</span>
          : peek.error ? <>
            <h1 className={s.h2}>{t('Ссылка не найдена', 'Link not found')}</h1>
            <p className={s.text}>{t('Проверьте, что ссылка скопирована целиком, или попросите преподавателя прислать новую.', 'Check that the whole link was copied, or ask your instructor for a new one.')}</p>
          </>
          : closed ? <>
            <h1 className={s.h2}>{status === 'used' ? t('Эта ссылка уже использована', 'This link has already been used') : status === 'expired' ? t('Срок действия ссылки истёк', 'This link has expired') : t('Ссылка отозвана', 'This link was revoked')}</h1>
            <p className={s.text}>{t('Каждая ссылка открывается один раз. Если это были вы, материалы доступны в разделе обучения на том устройстве, где вы её открыли. Для другого устройства попросите новую ссылку.', 'Each link opens once. If it was you, the materials are available under Learning on the device where you opened it. For another device, ask for a new link.')}</p>
            <Link to={ROUTES.learning} className={s.link}>{t('Перейти к обучению →', 'Go to Learning →')}</Link>
          </>
          : <>
            <h1 className={s.h2}>{peek.data?.name ? t(`${peek.data.name}, добро пожаловать`, `Welcome, ${peek.data.name}`) : t('Добро пожаловать', 'Welcome')}</h1>
            <p className={s.text}>{t('Вас пригласили в программу ', 'You have been invited to ')}<b>{p ? pick(p.title) : peek.data?.program}</b>{t('. Нажмите кнопку, чтобы открыть материалы на этом устройстве. Ссылка сработает один раз и привяжется к вашему аккаунту.', '. Press the button to open the materials on this device. The link works once and is tied to your account.')}</p>
            <button type="button" className={s.cta} style={{ alignSelf: 'flex-start' }} disabled={busy} onClick={accept}>{busy ? '…' : t('Открыть доступ', 'Open access')}</button>
            {err && <span className={s.small} style={{ color: '#b91c1c' }}>{err}</span>}
          </>}
      </section>
    </div>
  );
}
