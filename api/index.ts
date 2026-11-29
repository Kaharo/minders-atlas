// Единственная функция Vercel. Импортирует только готовый бандл server-dist/handler.mjs (собирается в npm run build).
// Все адреса /api/* приходят сюда через rewrite в vercel.json: исходный путь лежит в параметре __p.
// Раньше файл назывался [...path].ts, но вне Next.js такой шаблон ловит только один сегмент пути,
// поэтому /api/glossary работал, а /api/glossary/<ключ> отдавал 404 и карточки записей были пустыми.
import { handler } from '../server-dist/handler.mjs';

const route = (req: Request): Promise<Response> => {
  const u = new URL(req.url), p = u.searchParams.get('__p');
  if (p == null) return handler(req);
  u.searchParams.delete('__p');
  u.pathname = '/api/' + p.split('/').map(encodeURIComponent).join('/');
  const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : req.body;
  return handler(new Request(u.toString(), { method: req.method, headers: req.headers, body, duplex: 'half' } as RequestInit));
};

export const GET = route;
export const POST = route;
export const PUT = route;
export const DELETE = route;
