export const ROUTES = {
  home: '/',
  atlas: (section: 'glossary' | 'research' | 'incidents' | 'benchmarks', key?: string) => `/atlas/${section}${key ? '/' + encodeURIComponent(key) : ''}`,
  request: '/atlas/example',
  /** Minders Benchmark живёт внутри раздела Benchmarks: внешние — /atlas/benchmarks, собственный — /atlas/benchmarks/minders */
  bench: {
    root: '/atlas/benchmarks/minders',
    tests: '/atlas/benchmarks/minders/tests',
    test: (key: string) => `/atlas/benchmarks/minders/tests/${encodeURIComponent(key)}`,
    models: '/atlas/benchmarks/minders/models',
    model: (id: string) => `/atlas/benchmarks/minders/models/${encodeURIComponent(id)}`,
    experiments: '/atlas/benchmarks/minders/experiments',
    experiment: (key: string) => `/atlas/benchmarks/minders/experiments/${encodeURIComponent(key)}`,
    methodology: '/atlas/benchmarks/minders/methodology'
  },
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
