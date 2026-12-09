// Обучение: доступ к программам, одноразовые приглашения, закрытые материалы.
//
// Как выдаётся доступ. Администратор (вход ключом ADMIN_KEY) создаёт приглашение на email участника.
// Получается ссылка /join/<токен>. Ссылка одноразовая: при первом открытии она привязывается к аккаунту
// этого email, открывает сессию и больше не работает ни у кого. Для второго устройства администратор
// выпускает новую ссылку на тот же email — участник попадает в тот же аккаунт, прогресс сохраняется.
// Простой GET по ссылке ничего не тратит (так превью в мессенджерах не «съедают» приглашение):
// приглашение принимается только по кнопке на странице (POST).
import { defineSystem, fail, type Ctx, type Entity, type World } from '../ecs/core';
import { Credential, Name, TAG } from '../components';
import { openSession, publicUser, requireUser, safeEqual, sha256, validEmail, normEmail } from './_shared';
import programsData from '../../data/learning/programs.json';

export type Role = 'participant' | 'instructor';
const ROLES: Role[] = ['participant', 'instructor'];
const PROGRAMS = new Map((programsData as { programs: { id: string; title: { ru: string }; modules: { slug: string }[] }[] }).programs.map(p => [p.id, p]));
const INVITE_DAYS = 14;
const MAX_FILE = 3 * 1024 * 1024;   // Vercel принимает тело запроса до 4,5 МБ; base64 добавляет треть

const hex = (b: Uint8Array) => [...b].map(x => x.toString(16).padStart(2, '0')).join('');

// Администратор входит ключом из переменной ADMIN_KEY (Vercel → Settings → Environment Variables).
// Открытая регистрация не может дать права: админ — только аккаунт ADMIN_EMAIL, вход в который сделан ключом.
const ADMIN_MARK = 'admin-key';
const adminEmail = () => normEmail(process.env.ADMIN_EMAIL || 'admin@minderslab.com');

export async function isAdmin(w: World, user: Entity | null): Promise<boolean> {
  if (user == null) return false;
  const r = await w.run('SELECT email, pass_hash FROM c_credential WHERE entity = ?', [user]);
  return r.rows.length > 0 && String(r.rows[0].email) === adminEmail() && String(r.rows[0].pass_hash) === ADMIN_MARK;
}

export const adminLogin = defineSystem<{ key?: unknown }, { user: unknown; cookie: string }>('admin.login', async (w, i) => {
  const key = process.env.ADMIN_KEY;
  if (!key || key.length < 16) fail(503, 'На сервере не задан ADMIN_KEY (не короче 16 символов)');
  if (typeof i.key !== 'string' || !safeEqual(await sha256(i.key), await sha256(key))) { await new Promise(r => setTimeout(r, 400)); fail(401, 'Неверный ключ'); }
  const email = adminEmail();
  const found = await w.run('SELECT entity FROM c_credential WHERE email = ?', [email]);
  let user: Entity;
  if (found.rows.length) {
    user = Number(found.rows[0].entity);
    // Если кто-то заранее зарегистрировал этот email паролем — забираем аккаунт и закрываем его сессии
    await w.run('UPDATE c_credential SET pass_hash = ? WHERE entity = ? AND pass_hash <> ?', [ADMIN_MARK, user, ADMIN_MARK]);
    await w.run('DELETE FROM entity WHERE id IN (SELECT entity FROM c_session WHERE user = ?)', [user]);
  } else {
    user = await w.spawn(`user:${email}`, [TAG.user]);
    await w.batch([w.setStmt(user, Credential, { email, pass_hash: ADMIN_MARK, pass_salt: '0'.repeat(32) }), w.setStmt(user, Name, { name: 'minders lab' })]);
  }
  return { user: await publicUser(w, user), cookie: await openSession(w, user) };
});

async function requireAdmin(w: World, ctx: Ctx): Promise<Entity> {
  const u = requireUser(ctx);
  if (!(await isAdmin(w, u))) fail(403, 'Только для администратора');
  return u;
}

/** Роль пользователя в программе: admin видит всё как преподаватель. */
async function roleIn(w: World, user: Entity | null, program: string): Promise<Role | null> {
  if (user == null) return null;
  if (await isAdmin(w, user)) return 'instructor';
  const r = await w.run('SELECT role FROM c_enroll WHERE entity = ? AND program = ?', [user, program]);
  return r.rows.length ? (String(r.rows[0].role) as Role) : null;
}
const sees = (role: Role | null, audience: string) => role === 'instructor' || (role === 'participant' && audience === 'participant');

// ---------------------------------------------------------------- доступ текущего пользователя

export const myAccess = defineSystem<void, { admin: boolean; programs: Record<string, Role> }>('learning.access', async (w, _i, ctx) => {
  if (ctx.user == null) return { admin: false, programs: {} };
  const admin = await isAdmin(w, ctx.user);
  const r = await w.run('SELECT program, role FROM c_enroll WHERE entity = ?', [ctx.user]);
  const programs: Record<string, Role> = Object.fromEntries(r.rows.map(x => [String(x.program), String(x.role) as Role]));
  if (admin) for (const id of PROGRAMS.keys()) programs[id] = 'instructor';
  return { admin, programs };
});

// ---------------------------------------------------------------- приглашения

const inviteStatus = (x: Record<string, unknown>) =>
  Number(x.revoked) ? 'revoked' : x.used_at != null ? 'used' : Number(x.expires_at) < Date.now() ? 'expired' : 'active';

export const createInvite = defineSystem<{ email?: unknown; name?: unknown; program?: unknown; role?: unknown; days?: unknown }, { token: string; invite: unknown }>('invites.create', async (w, i, ctx) => {
  await requireAdmin(w, ctx);
  if (!validEmail(i.email)) fail(400, 'Некорректный email');
  if (typeof i.program !== 'string' || !PROGRAMS.has(i.program)) fail(400, 'Нет такой программы');
  const role = (i.role ?? 'participant') as Role;
  if (!ROLES.includes(role)) fail(400, 'Роль: participant или instructor');
  const days = Math.min(Math.max(Number(i.days) || INVITE_DAYS, 1), 60);
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const hash = await sha256(token);
  const e = await w.spawn(`invite:${hash.slice(0, 16)}`, [TAG.invite]);
  const name = typeof i.name === 'string' ? i.name.trim().slice(0, 80) || null : null;
  await w.run('INSERT INTO c_invite (entity, token_hash, email, name, program, role, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [e, hash, normEmail(i.email as string), name, i.program as string, role, Date.now() + days * 86400_000]);
  return { token, invite: { id: e, email: normEmail(i.email as string), name, program: i.program, role, status: 'active' } };
});

export const listInvites = defineSystem<void, { items: unknown[] }>('invites.list', async (w, _i, ctx) => {
  await requireAdmin(w, ctx);
  const r = await w.run('SELECT entity AS id, email, name, program, role, expires_at, used_at, revoked FROM c_invite ORDER BY entity DESC LIMIT 300');
  return { items: r.rows.map(x => ({ id: Number(x.id), email: x.email, name: x.name, program: x.program, role: x.role, expires_at: Number(x.expires_at), used_at: x.used_at == null ? null : Number(x.used_at), status: inviteStatus(x) })) };
});

export const revokeInvite = defineSystem<{ id: number }, { ok: true }>('invites.revoke', async (w, i, ctx) => {
  await requireAdmin(w, ctx);
  await w.run('UPDATE c_invite SET revoked = 1 WHERE entity = ?', [i.id]);
  return { ok: true };
});

/** Участники программы с доступом. */
export const listEnrollments = defineSystem<void, { items: unknown[] }>('enrollments.list', async (w, _i, ctx) => {
  await requireAdmin(w, ctx);
  const r = await w.run('SELECT e.entity AS id, e.program, e.role, e.created_at, c.email, n.name FROM c_enroll e JOIN c_credential c ON c.entity = e.entity LEFT JOIN c_name n ON n.entity = e.entity ORDER BY e.created_at DESC');
  return { items: r.rows.map(x => ({ id: Number(x.id), program: x.program, role: x.role, since: x.created_at, email: x.email, name: x.name })) };
});

/** Закрыть доступ: снимает запись о программе и закрывает все сессии пользователя. */
export const removeEnrollment = defineSystem<{ id: number; program: string | null }, { ok: true }>('enrollments.remove', async (w, i, ctx) => {
  await requireAdmin(w, ctx);
  if (!i.program) fail(400, 'Нужна программа');
  await w.run('DELETE FROM c_enroll WHERE entity = ? AND program = ?', [i.id, i.program]);
  await w.run('DELETE FROM entity WHERE id IN (SELECT entity FROM c_session WHERE user = ?)', [i.id]);
  return { ok: true };
});

async function findInvite(w: World, token: unknown) {
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) fail(404, 'Ссылка не найдена');
  const r = await w.run('SELECT entity, email, name, program, role, expires_at, used_at, revoked FROM c_invite WHERE token_hash = ?', [await sha256(token as string)]);
  return r.rows[0] ?? fail(404, 'Ссылка не найдена');
}

/** Что за приглашение (без принятия): имя программы и статус. */
export const peekInvite = defineSystem<{ token: string }, unknown>('invites.peek', async (w, i) => {
  const x = await findInvite(w, i.token);
  return { program: x.program, name: x.name, status: inviteStatus(x) };
});

/** Принять приглашение: аккаунт по email (создаётся при первом входе), доступ к программе, сессия. */
export const acceptInvite = defineSystem<{ token?: unknown }, { user: unknown; program: string; cookie: string }>('invites.accept', async (w, i) => {
  const x = await findInvite(w, i.token);
  const status = inviteStatus(x);
  if (status === 'used') fail(410, 'Эта ссылка уже использована. Попросите новую.');
  if (status === 'expired') fail(410, 'Срок действия ссылки истёк. Попросите новую.');
  if (status === 'revoked') fail(410, 'Ссылка отозвана.');
  // Сначала помечаем ссылку использованной: при двух одновременных открытиях выиграет одно
  const claim = await w.run('UPDATE c_invite SET used_at = ? WHERE entity = ? AND used_at IS NULL AND revoked = 0', [Date.now(), x.entity]);
  if (!claim.rowsAffected) fail(410, 'Эта ссылка уже использована. Попросите новую.');
  const email = String(x.email);
  const found = await w.run('SELECT entity FROM c_credential WHERE email = ?', [email]);
  let user: Entity;
  if (found.rows.length) user = Number(found.rows[0].entity);
  else {
    user = await w.spawn(`user:${email}`, [TAG.user]);
    // Пароля нет: вход только по ссылке. Пустой хеш никогда не совпадёт при входе по паролю.
    await w.batch([w.setStmt(user, Credential, { email, pass_hash: '', pass_salt: '0'.repeat(32) }), w.setStmt(user, Name, { name: (x.name as string | null) ?? null })]);
  }
  const role = String(x.role) as Role;
  // Роль не понижаем: преподаватель, получивший ссылку участника, остаётся преподавателем
  await w.run(`INSERT INTO c_enroll (entity, program, role) VALUES (?, ?, ?) ON CONFLICT(entity, program) DO UPDATE SET role = CASE WHEN c_enroll.role = 'instructor' THEN 'instructor' ELSE excluded.role END`, [user, String(x.program), role]);
  await w.run('UPDATE c_invite SET used_by = ? WHERE entity = ?', [user, x.entity]);
  return { user: await publicUser(w, user), program: String(x.program), cookie: await openSession(w, user) };
});

// ---------------------------------------------------------------- материалы

export const listFiles = defineSystem<{ program: string; module: string | null }, { role: Role | null; items: unknown[] }>('files.list', async (w, i, ctx) => {
  const role = await roleIn(w, ctx.user, i.program);
  if (!role) return { role: null, items: [] };
  const r = await w.run(`SELECT entity AS id, module, title, audience, name, mime, size FROM c_file WHERE program = ?${i.module ? ' AND module = ?' : ''} ORDER BY module, entity`, i.module ? [i.program, i.module] : [i.program]);
  return { role, items: r.rows.filter(x => sees(role, String(x.audience))).map(x => ({ id: Number(x.id), module: x.module, title: x.title, audience: x.audience, name: x.name, mime: x.mime, size: Number(x.size) })) };
});

export async function downloadFile(w: World, id: number, ctx: Ctx): Promise<Response> {
  requireUser(ctx);
  const r = await w.run('SELECT program, audience, name, mime, data FROM c_file WHERE entity = ?', [id]);
  const f = r.rows[0] ?? fail(404, 'Файл не найден');
  if (!sees(await roleIn(w, ctx.user, String(f.program)), String(f.audience))) fail(403, 'Нет доступа к этому файлу');
  const data = f.data as ArrayBuffer;
  const inline = String(f.mime) === 'application/pdf';
  return new Response(new Uint8Array(data), { headers: {
    'content-type': String(f.mime),
    'content-disposition': `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(String(f.name))}`,
    'cache-control': 'private, no-store',
    'x-content-type-options': 'nosniff'
  } });
}

export const uploadFile = defineSystem<{ program?: unknown; module?: unknown; title?: unknown; audience?: unknown; name?: unknown; mime?: unknown; data?: unknown }, { id: number }>('files.upload', async (w, i, ctx) => {
  await requireAdmin(w, ctx);
  const p = typeof i.program === 'string' ? PROGRAMS.get(i.program) : undefined;
  if (!p) fail(400, 'Нет такой программы');
  if (typeof i.module !== 'string' || !p.modules.some(m => m.slug === i.module)) fail(400, 'Нет такого занятия');
  if (i.audience !== 'participant' && i.audience !== 'instructor') fail(400, 'audience: participant или instructor');
  if (typeof i.name !== 'string' || !i.name || i.name.length > 160) fail(400, 'Нужно имя файла');
  if (typeof i.data !== 'string') fail(400, 'Нет содержимого файла');
  const bytes = Uint8Array.from(atob(i.data as string), c => c.charCodeAt(0));
  if (!bytes.length || bytes.length > MAX_FILE) fail(413, 'Файл до 3 МБ');
  const title = typeof i.title === 'string' && i.title.trim() ? i.title.trim().slice(0, 160) : (i.name as string);
  const mime = typeof i.mime === 'string' && /^[\w.+-]+\/[\w.+-]+$/.test(i.mime) ? i.mime : 'application/octet-stream';
  const e = await w.spawn(`file:${hex(crypto.getRandomValues(new Uint8Array(8)))}`, [TAG.file]);
  await w.run('INSERT INTO c_file (entity, program, module, title, audience, name, mime, size, data) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [e, p.id, i.module as string, title, i.audience as string, i.name as string, mime, bytes.length, bytes]);
  return { id: e };
});

export const deleteFile = defineSystem<{ id: number }, { ok: true }>('files.delete', async (w, i, ctx) => {
  await requireAdmin(w, ctx);
  await w.run('DELETE FROM entity WHERE id = ? AND id IN (SELECT entity FROM c_file)', [i.id]);
  return { ok: true };
});
