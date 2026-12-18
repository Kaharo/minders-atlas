import { useEffect, useRef } from 'react';
import { createBrowserRouter, Navigate, Outlet, useLocation } from 'react-router-dom';
import { PROGRAMS } from '@/entities/learning';
import { Header } from '@/widgets/header';
import { HomePage } from '@/pages/home';
import { AtlasPage } from '@/pages/atlas';
import { AtlasAboutPage } from '@/pages/atlas-about';
import { PulsePage } from '@/pages/pulse';
import { GlossaryPage } from '@/pages/glossary';
import { AboutPage } from '@/pages/about';
import { KanatPage } from '@/pages/kanat';
import { PersonPage } from '@/pages/person';
import { WorkPage } from '@/pages/work';
import { LearningPage } from '@/pages/learning';
import { ProgramPage } from '@/pages/program';
import { ModulePage } from '@/pages/module';
import { JoinPage } from '@/pages/join';
import { AdminPage } from '@/pages/admin';
import { NotFoundPage } from '@/pages/not-found';
import { AtlasWindow, isEmbedded } from '@/widgets/atlas-window';
import { ProductsPage, DirectionPage } from '@/pages/products';
import { ROUTES } from '@/shared/config/routes';
import styles from './layout.module.css';

function Layout() {
  const { pathname, hash } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  // Новая страница всегда открывается сверху (кроме перехода к якорю).
  useEffect(() => { if (!hash) { mainRef.current?.scrollTo(0, 0); window.scrollTo(0, 0); } }, [pathname, hash]);
  const full = pathname.startsWith('/atlas') && pathname !== ROUTES.atlasAbout;
  // Студийные страницы во всю ширину: свои поля и сетка задаются внутри страницы.
  const wide = pathname === ROUTES.home || pathname.startsWith('/about') || pathname.startsWith('/work') || pathname.startsWith('/products');
  return (
    <div className={styles.shell}>
      <Header />
      <main ref={mainRef} className={full ? styles.full : wide ? styles.wide : styles.main}>
        <Outlet />
      </main>
      {!isEmbedded() && <AtlasWindow />}
    </div>
  );
}

// minders lab: главная и «О нас» — lab; /atlas, /glossary, /pulse — Atlas (адреса прежние); /learning — обучение.
export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: ROUTES.home, element: <HomePage /> },
      { path: ROUTES.atlasAbout, element: <AtlasAboutPage /> },
      { path: '/atlas/:section', element: <AtlasPage /> },
      { path: '/atlas/:section/:key', element: <AtlasPage /> },
      { path: ROUTES.pulse, element: <PulsePage /> },
      { path: ROUTES.about, element: <AboutPage /> },
      { path: ROUTES.kanat, element: <KanatPage /> },
      { path: '/about/:id', element: <PersonPage /> },
      { path: '/work/:id', element: <WorkPage /> },
      { path: ROUTES.products, element: <ProductsPage /> },
      { path: '/products/:id', element: <DirectionPage /> },
      { path: ROUTES.glossary, element: <GlossaryPage /> },
      { path: ROUTES.glossary + '/:key', element: <GlossaryPage /> },
      // Один продукт обучения — сразу его программа; каталог появится, когда программ станет несколько.
      { path: ROUTES.learning, element: PROGRAMS.length === 1 ? <Navigate to={ROUTES.program(PROGRAMS[0].id)} replace /> : <LearningPage /> },
      { path: '/learning/:program', element: <ProgramPage /> },
      { path: '/learning/:program/:module', element: <ModulePage /> },
      { path: '/join/:token', element: <JoinPage /> },
      { path: ROUTES.admin, element: <AdminPage /> },
      { path: '*', element: <NotFoundPage /> }
    ]
  }
]);
