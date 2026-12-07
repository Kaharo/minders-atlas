import { useEffect, useState } from 'react';
import { api } from '@/shared/api/client';
import { useSession } from '@/entities/user';
import type { Bilingual } from '@/shared/i18n';
import data from '../../../data/learning/programs.json';

export type BlockId = 'understand' | 'build' | 'lead';
export type Role = 'participant' | 'instructor';
export interface BilingualList { ru: string[]; en: string[] }
export interface Module {
  no: string; slug: string; block: BlockId; status: 'ready' | 'draft'; minutes: number;
  title: Bilingual; goal: Bilingual; topics: BilingualList; artifact: Bilingual; terms: { key: string; ru: string; en: string }[];
}
export interface Program {
  id: string; status: 'ready' | 'draft'; title: Bilingual; audience: Bilingual; format: Bilingual; lead: Bilingual; case: Bilingual;
  blocks: { id: BlockId; title: Bilingual; text: Bilingual }[]; outcomes: BilingualList; modules: Module[];
}
export interface FileItem { id: number; module: string; title: string; audience: Role; name: string; mime: string; size: number }
export interface Access { admin: boolean; programs: Record<string, Role> }

export const PROGRAMS = (data as { programs: Program[] }).programs;
export const getProgram = (id: string | undefined) => PROGRAMS.find(p => p.id === id) ?? null;
export const BLOCK_COLOR: Record<BlockId, string> = { understand: '#7650F5', build: '#365CF5', lead: '#239DE9' };
export const progressKey = (program: string, slug: string) => `learning:${program}/${slug}`;

export const learningApi = {
  access: () => api.get<Access>('/learning/access'),
  files: (program: string, module?: string) => api.get<{ role: Role | null; items: FileItem[] }>(`/learning/${program}/files`, { module }),
  fileUrl: (id: number) => `/api/learning/files/${id}`,
  peekInvite: (token: string) => api.get<{ program: string; name: string | null; status: 'active' | 'used' | 'expired' | 'revoked' }>(`/invite/${token}`),
  acceptInvite: (token: string) => api.post<{ user: { id: number; email: string; name: string | null; created_at: string }; program: string }>('/invite/accept', { token })
};

/** Доступ текущего пользователя к программам; обновляется при входе и выходе. */
export function useAccess(): { access: Access | null; loading: boolean } {
  const { user, status } = useSession();
  const [state, setState] = useState<{ access: Access | null; loading: boolean }>({ access: null, loading: true });
  useEffect(() => {
    if (status === 'loading') return;
    if (!user) { setState({ access: { admin: false, programs: {} }, loading: false }); return; }
    let live = true;
    learningApi.access().then(a => live && setState({ access: a, loading: false }), () => live && setState({ access: { admin: false, programs: {} }, loading: false }));
    return () => { live = false; };
  }, [user, status]);
  return state;
}

export const fmtSize = (n: number) => n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} МБ` : `${Math.max(1, Math.round(n / 1024))} КБ`;
