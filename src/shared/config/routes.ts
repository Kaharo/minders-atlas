export const ROUTES = {
  home: '/',
  atlas: (section: 'glossary' | 'research' | 'incidents' | 'benchmarks', key?: string) => `/atlas/${section}${key ? '/' + encodeURIComponent(key) : ''}`,
  request: '/atlas/example',
  atlasAbout: '/atlas/about',
  glossary: '/glossary',
  pulse: '/pulse',
  about: '/about',
  kanat: '/about/kanat',
  products: '/products',
  direction: (id: string) => `/products/${id}`,
  work: (id: string) => `/work/${id}`,
  learning: '/learning',
  program: (id: string) => `/learning/${id}`,
  module: (id: string, slug: string) => `/learning/${id}/${slug}`,
  join: (token: string) => `/join/${token}`,
  admin: '/admin',
  term: (key: string) => `/glossary/${encodeURIComponent(key)}`
} as const;
