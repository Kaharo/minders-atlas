import { useEffect, useState, type FormEvent } from 'react';
import { useLocale } from '@/shared/i18n';
import { api } from '@/shared/api/client';
import { useLoad } from '@/shared/lib/useLoad';
import { Input } from '@/shared/ui';
import { useSession } from '@/entities/user';
import { PROGRAMS, learningApi, useAccess, fmtSize, type FileItem, type Role } from '@/entities/learning';
import s from '@/shared/ui/lab.module.css';

interface Invite { id: number; email: string; name: string | null; program: string; role: Role; expires_at: number; used_at: number | null; status: 'active' | 'used' | 'expired' | 'revoked' }
interface Enrollment { id: number; email: string; name: string | null; program: string; role: Role; since: string }

const STATUS: Record<Invite['status'], [string, string]> = { active: ['ждёт открытия', 'waiting'], used: ['открыта', 'opened'], expired: ['истекла', 'expired'], revoked: ['отозвана', 'revoked'] };
const date = (ms: number) => new Date(ms).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

const toBase64 = (f: File) => new Promise<string>((ok, bad) => {
  const r = new FileReader();
  r.onload = () => ok(String(r.result).split(',')[1] ?? '');
  r.onerror = () => bad(r.error);
  r.readAsDataURL(f);
});

function InviteForm({ onDone }: { onDone: () => void }) {
  const { t, pick } = useLocale();
  const [f, setF] = useState({ name: '', email: '', program: PROGRAMS[0].id, role: 'participant' as Role });
  const [link, setLink] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr(null); setLink(null); setCopied(false);
    try {
      const r = await api.post<{ token: string }>('/admin/invites', f);
      setLink(`${location.origin}/join/${r.token}`);
      setF(x => ({ ...x, name: '', email: '' }));
      onDone();
    } catch (e2) { setErr((e2 as Error).message); }
  };
  return (
    <form className={s.section} onSubmit={submit}>
      <div className={s.form}>
        <label className={s.field}>{t('Имя', 'Name')}<Input value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="Айгерим" /></label>
        <label className={s.field}>Email<Input type="email" required value={f.email} onChange={e => setF({ ...f, email: e.target.value })} placeholder="name@company.kz" /></label>
        <label className={s.field}>{t('Программа', 'Programme')}<select className={s.select} value={f.program} onChange={e => setF({ ...f, program: e.target.value })}>{PROGRAMS.map(p => <option key={p.id} value={p.id}>{pick(p.title)}</option>)}</select></label>
        <label className={s.field}>{t('Роль', 'Role')}<select className={s.select} value={f.role} onChange={e => setF({ ...f, role: e.target.value as Role })}><option value="participant">{t('участник', 'participant')}</option><option value="instructor">{t('преподаватель', 'instructor')}</option></select></label>
        <button type="submit" className={s.cta}>{t('Создать ссылку', 'Create link')}</button>
      </div>
      {err && <span className={s.small} style={{ color: '#b91c1c' }}>{err}</span>}
      {link && <div className={s.section} style={{ gap: 6 }}>
        <div className={s.copy}><span style={{ flex: 1 }}>{link}</span><button type="button" className={s.ghost} style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => { void navigator.clipboard.writeText(link); setCopied(true); }}>{copied ? t('скопировано', 'copied') : t('копировать', 'copy')}</button></div>
        <span className={s.small}>{t('Ссылка показывается один раз. Она действует 14 дней и открывается один раз: после этого привязывается к аккаунту этого email.', 'The link is shown once. It is valid for 14 days and opens once, then it is tied to this email’s account.')}</span>
      </div>}
    </form>
  );
}

function Invites({ tick }: { tick: number }) {
  const { t, locale } = useLocale();
  const list = useLoad(`invites:${tick}`, () => api.get<{ items: Invite[] }>('/admin/invites').then(r => r.items));
  const li = locale === 'en' ? 1 : 0;
  if (!list.data?.length) return <span className={s.small}>{list.loading ? '…' : t('Ссылок пока нет.', 'No links yet.')}</span>;
  return (
    <div className={s.tableWrap}><table className={s.table}>
      <thead><tr><th>{t('Кому', 'To')}</th><th>{t('Роль', 'Role')}</th><th>{t('Статус', 'Status')}</th><th>{t('Действует до', 'Valid until')}</th><th /></tr></thead>
      <tbody>{list.data.map(x => (
        <tr key={x.id}>
          <td>{x.name ? <b>{x.name}</b> : null} {x.email}</td>
          <td>{x.role === 'instructor' ? t('преподаватель', 'instructor') : t('участник', 'participant')}</td>
          <td><span className={`${s.badge} ${x.status === 'used' ? s.ready : s.draft}`}>{STATUS[x.status][li]}{x.used_at ? ` ${date(x.used_at)}` : ''}</span></td>
          <td className={s.small}>{date(x.expires_at)}</td>
          <td>{x.status === 'active' && <button type="button" className={s.link} onClick={async () => { await api.del('/admin/invites', { id: x.id }); list.reload(); }}>{t('отозвать', 'revoke')}</button>}</td>
        </tr>
      ))}</tbody>
    </table></div>
  );
}

function People({ tick }: { tick: number }) {
  const { t, pick } = useLocale();
  const list = useLoad(`enroll:${tick}`, () => api.get<{ items: Enrollment[] }>('/admin/enrollments').then(r => r.items));
  if (!list.data?.length) return <span className={s.small}>{list.loading ? '…' : t('Участников пока нет.', 'No participants yet.')}</span>;
  return (
    <div className={s.tableWrap}><table className={s.table}>
      <thead><tr><th>{t('Участник', 'Participant')}</th><th>{t('Программа', 'Programme')}</th><th>{t('Роль', 'Role')}</th><th>{t('С', 'Since')}</th><th /></tr></thead>
      <tbody>{list.data.map(x => (
        <tr key={`${x.id}:${x.program}`}>
          <td>{x.name ? <b>{x.name}</b> : null} {x.email}</td>
          <td>{pick(PROGRAMS.find(p => p.id === x.program)?.title) || x.program}</td>
          <td>{x.role === 'instructor' ? t('преподаватель', 'instructor') : t('участник', 'participant')}</td>
          <td className={s.small}>{x.since.slice(0, 10)}</td>
          <td><button type="button" className={s.link} onClick={async () => { if (!confirm(t('Закрыть доступ?', 'Remove access?'))) return; await api.del('/admin/enrollments', { id: x.id, program: x.program }); list.reload(); }}>{t('закрыть доступ', 'remove access')}</button></td>
        </tr>
      ))}</tbody>
    </table></div>
  );
}

function Materials() {
  const { t, pick } = useLocale();
  const [program, setProgram] = useState(PROGRAMS[0].id);
  const p = PROGRAMS.find(x => x.id === program)!;
  const [f, setF] = useState({ module: p.modules[0].slug, audience: 'participant' as Role, title: '' });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const list = useLoad(`files:${program}`, () => learningApi.files(program).then(r => r.items));
  const submit = async (e: FormEvent) => {
    e.preventDefault(); if (!file) return;
    setBusy(true); setErr(null);
    try {
      if (file.size > 3 * 1024 * 1024) throw new Error(t('Файл больше 3 МБ. Сожмите PDF или разделите файл.', 'File over 3 MB. Compress the PDF or split it.'));
      await api.post('/admin/files', { program, module: f.module, audience: f.audience, title: f.title || file.name.replace(/\.[^.]+$/, ''), name: file.name, mime: file.type || 'application/octet-stream', data: await toBase64(file) });
      setFile(null); setF({ ...f, title: '' }); (e.target as HTMLFormElement).reset(); list.reload();
    } catch (e2) { setErr((e2 as Error).message); }
    finally { setBusy(false); }
  };
  const byModule = (slug: string) => (list.data ?? []).filter((x: FileItem) => x.module === slug);
  return (
    <div className={s.section}>
      <form className={s.form} onSubmit={submit}>
        <label className={s.field}>{t('Программа', 'Programme')}<select className={s.select} value={program} onChange={e => setProgram(e.target.value)}>{PROGRAMS.map(x => <option key={x.id} value={x.id}>{pick(x.title)}</option>)}</select></label>
        <label className={s.field}>{t('Занятие', 'Session')}<select className={s.select} value={f.module} onChange={e => setF({ ...f, module: e.target.value })}>{p.modules.map(m => <option key={m.slug} value={m.slug}>{m.no}. {pick(m.title)}</option>)}</select></label>
        <label className={s.field}>{t('Кому видно', 'Visible to')}<select className={s.select} value={f.audience} onChange={e => setF({ ...f, audience: e.target.value as Role })}><option value="participant">{t('участникам', 'participants')}</option><option value="instructor">{t('только преподавателю', 'instructor only')}</option></select></label>
        <label className={s.field}>{t('Название', 'Title')}<Input value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder={t('Презентация', 'Slides')} /></label>
        <label className={s.field}>{t('Файл до 3 МБ', 'File up to 3 MB')}<input type="file" required onChange={e => setFile(e.target.files?.[0] ?? null)} /></label>
        <button type="submit" className={s.cta} disabled={busy}>{busy ? '…' : t('Загрузить', 'Upload')}</button>
      </form>
      {err && <span className={s.small} style={{ color: '#b91c1c' }}>{err}</span>}
      <div className={s.tableWrap}><table className={s.table}>
        <thead><tr><th>{t('Занятие', 'Session')}</th><th>{t('Материал', 'Material')}</th><th>{t('Кому', 'For')}</th><th /></tr></thead>
        <tbody>{p.modules.flatMap(m => byModule(m.slug).map(x => (
          <tr key={x.id}>
            <td>{m.no}</td>
            <td><a href={learningApi.fileUrl(x.id)} target="_blank" rel="noopener">{x.title}</a> <span className={s.small}>{x.name} · {fmtSize(x.size)}</span></td>
            <td>{x.audience === 'instructor' ? t('преподаватель', 'instructor') : t('участники', 'participants')}</td>
            <td><button type="button" className={s.link} onClick={async () => { if (!confirm(t('Удалить файл?', 'Delete file?'))) return; await api.del('/admin/files', { id: x.id }); list.reload(); }}>{t('удалить', 'delete')}</button></td>
          </tr>
        )))}</tbody>
      </table></div>
    </div>
  );
}

function KeyLogin() {
  const { t } = useLocale();
  const { setUser } = useSession();
  const [key, setKey] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setErr(null);
    try { setUser((await api.post<{ user: Parameters<typeof setUser>[0] }>('/admin/login', { key })).user); }
    catch (e2) { setErr((e2 as Error).message); setBusy(false); }
  };
  return (
    <form className={s.section} onSubmit={submit} style={{ gap: 10 }}>
      <label className={s.field}>{t('Ключ администратора', 'Admin key')}<Input type="password" required autoComplete="current-password" value={key} onChange={e => setKey(e.target.value)} /></label>
      <button type="submit" className={s.cta} style={{ alignSelf: 'flex-start' }} disabled={busy}>{busy ? '…' : t('Войти', 'Sign in')}</button>
      {err && <span className={s.small} style={{ color: '#b91c1c' }}>{err}</span>}
    </form>
  );
}

/** Управление обучением: персональные ссылки, участники, материалы. Вход — ключом ADMIN_KEY из настроек Vercel. */
export function AdminPage() {
  const { t } = useLocale();
  const { status } = useSession();
  const { access, loading } = useAccess();
  const [tick, setTick] = useState(0);
  useEffect(() => { document.title = t('Управление · minders lab', 'Admin · minders lab'); }, [t]);
  if (status === 'loading' || loading) return <div className={s.page}><span className={s.small}>…</span></div>;
  if (!access?.admin) return (
    <div className={s.page} style={{ maxWidth: 520 }}>
      <section className={s.card} style={{ marginTop: 40, padding: 30 }}>
        <h1 className={s.h2}>{t('Управление обучением', 'Learning admin')}</h1>
        <p className={s.text}>{t('Вход по ключу администратора. Ключ задаётся в настройках Vercel (переменная ADMIN_KEY).', 'Sign in with the admin key, set in Vercel settings (ADMIN_KEY variable).')}</p>
        <KeyLogin />
      </section>
    </div>
  );
  return (
    <div className={s.page}>
      <section className={s.hero} style={{ paddingTop: 12 }}>
        <span className={s.kicker}>minders learning</span>
        <h1 className={s.h1}>{t('Управление обучением', 'Learning admin')}</h1>
      </section>
      <section className={s.card}>
        <h2 className={s.h2}>{t('Персональная ссылка', 'Personal link')}</h2>
        <InviteForm onDone={() => setTick(x => x + 1)} />
        <h3 className={s.h3} style={{ marginTop: 10 }}>{t('Выданные ссылки', 'Issued links')}</h3>
        <Invites tick={tick} />
      </section>
      <section className={s.card}>
        <h2 className={s.h2}>{t('Участники', 'Participants')}</h2>
        <People tick={tick} />
      </section>
      <section className={s.card}>
        <h2 className={s.h2}>{t('Материалы занятий', 'Session materials')}</h2>
        <p className={s.small}>{t('Файлы хранятся в базе сайта, а не в репозитории (он публичный), и открываются только участникам после входа.', 'Files are stored in the site database, not the (public) repository, and open only to signed-in participants.')}</p>
        <Materials />
      </section>
    </div>
  );
}
