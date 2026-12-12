import React, { useEffect, useState, ComponentType, Suspense } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { PageRenderer } from '@/components/PageRenderer';
import { SEO } from '@/components/SEO';
import type { PageRecord } from '@/types/PageSystem';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ScrollToTopButton } from '@/components/ScrollToTopButton';
// @ts-expect-error - BuilderPageRenderer may not have full type definitions in build step
import BuilderPageRenderer from '@/components/builder/BuilderPageRenderer';
import { Block } from '@/types/builder';
import {
  getFunctionalStructureForPage,
  isDesignLockedFunctionalPage,
} from '@/lib/functional-page-structure';
import { createHtmlCraftStructure } from '@/lib/craft-html-structure';
import HomePage from './HomePage';
import ToolsPlatform from './ToolsPlatform';
import Showroom from './Showroom';
import Documents from './Documents';
import Events from './Events';
import Labels from './Labels';
import AboutPage from './About';
import { useGlobalHeader } from '@/components/MainLayout';

// Craft.js read-only rendering — import lazy pour éviter d'alourdir le bundle public
const CraftPageRenderer = React.lazy(() => import('@/components/CraftPageRenderer'));

// Loading spinner pour le lazy loading Craft.js
const PageLoading = () => (
  <div className="flex items-center justify-center py-20">
    <div className="text-center">
      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-3"></div>
      <p className="text-sm text-gray-500">Chargement...</p>
    </div>
  </div>
);

const PAGE_ALIASES: Record<string, string> = {
  home: 'home',
  about: 'about',
  'utilite-publique': 'utilite-publique',
  'formation-certification': 'formation-certification',
  'normes-ressources': 'normes-ressources',
  'projets-realisations': 'projets-realisations',
  // Redirections legacy
  projets: 'projets-realisations',
  galerie: 'projets-realisations',
  actualites: 'actualites-evenements',
  'actualites-evenements': 'actualites-evenements',
  'contact-premium': 'contact-premium',
  formations: 'formations',
  trainings: 'formations',
  'formations-proquelec': 'formations',
  'expertises-techniques': 'expertises-techniques',
  expertises: 'expertises-techniques',
  'expert-lab': 'expert-lab',
  // Espaces (vers slugs canoniques)
  'espace-menages': 'menages',
  'espace-professionnels': 'professionnels',
  'espace-autorites': 'autorites',
  'espace-partenaires': 'partenaires',
  avantages: 'avantages',
  // Slugs du menu BD
  'nos-actions': 'activities',
  marches: 'portal/marches',
  collectivites: 'utilite-publique',
  publications: 'normes-ressources',
  faq: 'faq',
  'normative-corpus': 'normes-ressources',
  'conseils-menages': 'menages',
  'espace-clients': 'menages',
  'ressources-pedagogiques': 'formations',
  'partenaires-liste': 'partenaires',
  partenaires: 'partenaires',
  'partenariat-senelec': 'partenaires',
  temoignages: 'temoignages',
  // Redirections précises pour purger les doublons et stubs du menu
  'actions/sensibilisation': 'activities',
  'actions/diagnostics': 'activities',
  'actions/conformite': 'activities',
  'actions/securisation': 'activities',
  'actions/collectivites': 'utilite-publique',
  'evenements/anniversaire': 'actualites-evenements',
  'evenements/ateliers': 'actualites-evenements',
  'evenements/conferences': 'actualites-evenements',
  'evenements/seminaires': 'actualites-evenements',
  'presse/communiques': 'presse',
  'presse/revue': 'presse',
  'formations/collectivites': 'formations',
  'formations/artisans': 'formations',
  'portal/dashboard': 'dashboard',
  'portal/formations': 'formations',
  // Le slug `blog` est rendu par la page CMS Blog + bloc LatestNews.
};

const SPECIAL_FALLBACK_PAGES: Record<string, ComponentType> = {
  home: HomePage,
  about: AboutPage,
  outils: ToolsPlatform,
  showroom: Showroom,
  documents: Documents,
  events: Events,
  labels: Labels,
};

const normalizeRouteSlug = (slug: string) =>
  slug
    .replace(/^\//, '')
    .replace(/\/$/, '')
    .replace(/^(fr|en)\//, '');

type ApiPageRecord = PageRecord & {
  content_raw?: string;
  status?: string;
  structure_json?: unknown;
  theme_config?: unknown;
  render_engine?: string;
  security_level?: string;
  immutable?: boolean;
};

function normalizePagesResponse(responseData: unknown): ApiPageRecord[] {
  const rows = Array.isArray(responseData)
    ? responseData
    : (responseData as { rows?: unknown[]; data?: unknown[] })?.rows ||
      (responseData as { rows?: unknown[]; data?: unknown[] })?.data ||
      [];

  return rows.filter((page): page is ApiPageRecord => {
    if (!page || typeof page !== 'object') return false;
    const candidate = page as Partial<ApiPageRecord>;
    return typeof candidate.slug === 'string' && typeof candidate.title === 'string';
  });
}

function isPublishedPage(page: ApiPageRecord) {
  if (page.status) return page.status === 'published';
  return page.is_published !== false;
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`${url} ${response.status} ${body.slice(0, 160)}`);
  }
  return response.json() as Promise<T>;
}

async function fetchPublishedPages(): Promise<ApiPageRecord[]> {
  const endpoints = ['/api/public/pages', '/api/pages'];

  for (const endpoint of endpoints) {
    try {
      return normalizePagesResponse(await fetchJson<unknown>(endpoint)).filter(isPublishedPage);
    } catch (error) {
      console.warn(`[DynamicPage] Chargement liste pages impossible depuis ${endpoint}:`, error);
    }
  }

  return [];
}

async function fetchPublishedPageBySlug(slug: string): Promise<ApiPageRecord | null> {
  const encodedSlug = encodeURIComponent(slug);
  const directEndpoints = slug.includes('/')
    ? []
    : [`/api/public/pages/slug/${encodedSlug}`, `/api/pages/slug/${encodedSlug}`];

  for (const endpoint of directEndpoints) {
    try {
      const page = normalizePagesResponse([await fetchJson<unknown>(endpoint)])[0];
      if (page && isPublishedPage(page)) return page;
    } catch (error) {
      console.warn(`[DynamicPage] Chargement page impossible depuis ${endpoint}:`, error);
    }
  }

  const pages = await fetchPublishedPages();
  return pages.find((page) => page.slug.replace(/^\//, '') === slug) || null;
}

/**
 * Détecte si une structure JSON est un arbre de nœuds Craft.js
 * (objet avec une clé "ROOT" contenant un type et des nœuds)
 */
function isCraftJsStructure(data: unknown): data is Record<string, unknown> {
  return (
    data !== null &&
    typeof data === 'object' &&
    !Array.isArray(data) &&
    'ROOT' in (data as Record<string, unknown>)
  );
}

/**
 * Page générique pour afficher toute page gérée par le système CMS
 * Remplace News.tsx, Trainings.tsx, etc.
 * Compatible WordPress: affiche le contenu et applique le design
 */

const DynamicPageComponent: React.FC = () => {
  useGlobalHeader().setHide(true);
  const { slug: paramSlug } = useParams<{ slug: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const rawSlug =
    paramSlug ||
    normalizeRouteSlug(location.pathname);
  const effectiveSlug = rawSlug === '' || rawSlug === 'fr' || rawSlug === 'en' ? 'home' : rawSlug;
  const [page, setPage] = useState<PageRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fallbackPageKey, setFallbackPageKey] = useState<string | null>(null);

  useEffect(() => {
    const match = location.pathname.match(/^\/(fr|en)(\/.*)?$/);
    if (match) {
      const cleanPath = match[2] || '/';
      navigate(cleanPath, { replace: true });
    }
  }, [location.pathname, navigate]);

  // Réinitialiser les états lors d'un changement de page
  useEffect(() => {
    setLoading(true);
    setPage(null);
    setError(null);
    setFallbackPageKey(null);
  }, [location.pathname]);

  // Gestion du défilement vers l'ancre (ex: /partenaires#institutionnels)
  useEffect(() => {
    if (!loading && location.hash) {
      const id = decodeURIComponent(location.hash.replace('#', ''));
      const timer = setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [loading, location.hash, page, fallbackPageKey]);

  useEffect(() => {
    const fetchPage = async () => {
      // Toujours utiliser le pathname complet comme slug (sans le leading slash)
      // Cela gère correctement /actions/conformite, /evenements/ateliers, etc.
      let effectiveSlug = normalizeRouteSlug(location.pathname);

      if (!effectiveSlug || effectiveSlug === '') {
        effectiveSlug = 'home';
      }

      // Supprimer les query strings et hash du slug
      effectiveSlug = effectiveSlug.split('?')[0].split('#')[0];

      const resolvedSlug = PAGE_ALIASES[effectiveSlug] || effectiveSlug;

      try {
        const data =
          (await fetchPublishedPageBySlug(effectiveSlug)) ||
          (effectiveSlug !== resolvedSlug ? await fetchPublishedPageBySlug(resolvedSlug) : null);

        if (!data) {
          const fallbackPageComponent = SPECIAL_FALLBACK_PAGES[effectiveSlug];
          if (fallbackPageComponent) {
            setFallbackPageKey(effectiveSlug);
            setPage(null);
            setLoading(false);
            return;
          }

          setError('Page non trouvée');
          setLoading(false);
          return;
        }

        // Parse les champs JSON si nécessaire
        const rawData = data;
        const pageData = {
          ...data,
          content: rawData.content_raw || data.content,
          content_blocks: (() => {
            const rawValue = data.content_blocks;
            if (Array.isArray(rawValue)) return rawValue;
            if (typeof rawValue === 'string') {
              try {
                const parsed = JSON.parse(rawValue);
                return Array.isArray(parsed) ? parsed : parsed ? [parsed] : [];
              } catch {
                return [];
              }
            }
            if (rawValue && typeof rawValue === 'object') return [rawValue];
            return [];
          })(),
          design_options:
            typeof data.design_options === 'string'
              ? JSON.parse(data.design_options)
              : data.design_options || {},
          seo_options:
            typeof data.seo_options === 'string'
              ? JSON.parse(data.seo_options)
              : data.seo_options || {},
          structure_json:
            typeof data.structure_json === 'string'
              ? JSON.parse(data.structure_json)
              : data.structure_json || null,
          theme_config:
            typeof data.theme_config === 'string'
              ? JSON.parse(data.theme_config)
              : data.theme_config || null,
        } as PageRecord;

        // Si la page est une page spéciale (outils, showroom, etc.)
        // avec render_engine='react' en DB, on charge QUAND MÊME les content_blocks
        // pour permettre l'ajout de blocs supplémentaires sous le composant React
        if (SPECIAL_FALLBACK_PAGES[effectiveSlug] && (data as any).render_engine === 'react') {
          setFallbackPageKey(effectiveSlug);
          setPage(pageData); // Garder les données pour les blocs additionnels
          setLoading(false);
          return;
        }

        setPage(pageData);
      } catch (err) {
        console.error('Erreur lors du chargement de la page:', err);
        setError('Erreur lors du chargement de la page');
      } finally {
        setLoading(false);
      }
    };

    fetchPage();
  }, [paramSlug, location.pathname]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-gray-600">Chargement de la page...</p>
        </div>
      </div>
    );
  }

  const specialFallbackPage = SPECIAL_FALLBACK_PAGES[fallbackPageKey || effectiveSlug];
  if (specialFallbackPage) {
    // Page hybride : composant React + blocs additionnels (s'il y en a)
    const hasExtraBlocks = page && page.content_blocks && page.content_blocks.length > 0;
    if (!hasExtraBlocks) {
      // Aucun bloc additionnel : afficher uniquement le composant React
      return React.createElement(specialFallbackPage);
    }
    // Blocs additionnels présents : afficher le composant PUIS les blocs
    return (
      <>
        {React.createElement(specialFallbackPage)}
        <div className="hybrid-extra-blocks">
          <PageRenderer page={page} />
        </div>
      </>
    );
  }

  if (error || !page) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-red-500 mb-4">404</h1>
          <p className="text-gray-600 mb-8">{error || 'Page non trouvée'}</p>
          <a
            href="/"
            className="inline-block px-6 py-3 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            ← Retour à l'accueil
          </a>
        </div>
      </div>
    );
  }

  // Determine the rendering strategy based on structure_json format
  const structureJson = (page as any).structure_json;
  const themeConfig = (page as any).theme_config;

  const themeVars = themeConfig
    ? {
        '--theme-primary-color': themeConfig.primaryColor || '#2563eb',
        '--theme-secondary-color': themeConfig.secondaryColor || '#4f46e5',
        '--theme-accent-color': themeConfig.accentColor || '#f59e0b',
        '--theme-surface-color': themeConfig.surfaceColor || '#ffffff',
        '--theme-text-color': themeConfig.textColor || '#0f172a',
        '--theme-font-family': themeConfig.fontFamily || 'Inter, sans-serif',
        '--theme-border-radius': themeConfig.borderRadius || '8px',
        '--theme-spacing-scale': themeConfig.spacingScale || '1',
        '--theme-mode': themeConfig.mode === 'dark' ? 'dark' : 'light',
        ...(themeConfig.surfaceColor ? { backgroundColor: themeConfig.surfaceColor } : {}),
        ...(themeConfig.textColor ? { color: themeConfig.textColor } : {}),
        ...(themeConfig.fontFamily ? { fontFamily: themeConfig.fontFamily } : {}),
      }
    : {};

  const renderPageContent = () => {
    try {
      // Functional immutable pages are design-locked: never render stale editable placeholders.
      if (isDesignLockedFunctionalPage(page as any)) {
        const { structure } = getFunctionalStructureForPage(
          page as any,
          (page as any).slug || effectiveSlug,
          page.title || 'Page fonctionnelle',
        );

        return (
          <Suspense fallback={<PageLoading />}>
            <CraftPageRenderer
              structureJson={structure}
              fallback={<RenderFallback page={page} />}
            />
          </Suspense>
        );
      }

      // Strategy 1: Legacy builder array of blocks
      if (structureJson && Array.isArray(structureJson) && structureJson.length > 0) {
        return <BuilderPageRenderer blocks={structureJson as Block[]} />;
      }

      // Strategy 2: Craft.js structure (rendu en lecture seule via Frame)
      if (structureJson && isCraftJsStructure(structureJson)) {
        return (
          <Suspense fallback={<PageLoading />}>
            <CraftPageRenderer
              structureJson={structureJson}
              fallback={<RenderFallback page={page} />}
            />
          </Suspense>
        );
      }

      // Strategy 3: HTML ou contenu brut
      const htmlContent = (page as any).content_raw || (page as any).content || '';
      const wrappedStructure = createHtmlCraftStructure(htmlContent);
      return (
        <Suspense fallback={<PageLoading />}>
          <CraftPageRenderer
            structureJson={wrappedStructure}
            fallback={<RenderFallback page={page} />}
          />
        </Suspense>
      );
    } catch (err) {
      console.error('[DynamicPage] Erreur rendu:', err);
      return <RenderFallback page={page} />;
    }
  };

  // Fallback HTML si le rendu Craft.js échoue
  const RenderFallback = ({ page }: { page: any }) => {
    const htmlContent = page?.content_raw || page?.content || '';
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        {htmlContent ? (
          <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
        ) : (
          <div className="text-center py-20">
            <h1 className="text-4xl font-bold text-slate-800 mb-4">{page?.title || 'Page'}</h1>
            <p className="text-slate-500">Contenu en cours de création.</p>
            <a
              href="/contact"
              className="inline-block mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Contacter PROQUELEC
            </a>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <SEO
        title={page.title}
        description={page.seo_options?.meta_description || page.meta_description || ''}
        image={(page as any).featured_image || (page as any).hero_background_image}
        keywords={(page as any).meta_keywords || (page as any).seo_options?.keywords}
        path={`/${page.slug}`}
      />

      {/* Global theme CSS variables pour HtmlBlock et autres contenus */}
      {themeConfig && (
        <style>{`
          :root {
            --theme-primary: ${themeConfig.primaryColor || '#2563eb'};
            --theme-secondary: ${themeConfig.secondaryColor || '#4f46e5'};
            --theme-font: ${themeConfig.fontFamily || 'Inter, sans-serif'};
            --theme-radius: ${themeConfig.borderRadius || '8px'};
            --theme-spacing: ${themeConfig.spacingScale || '1'};
          }
        `}</style>
      )}

      <Header />

      {/* 🔵 Badge pour pages hybrides */}
      {(page as any).immutable === true && (page as any).design_options?.page_type === 'hybrid' && (
        <div className="bg-blue-50 border-b border-blue-200">
          <div className="max-w-7xl mx-auto px-4 py-2 flex items-center gap-2 text-sm text-blue-700">
            <svg
              className="w-4 h-4 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418"
              />
            </svg>
            <span className="font-medium">Page hybride</span>
            <span className="text-blue-500">·</span>
            <span>Contenu éditable avec blocs logiques intégrés.</span>
          </div>
        </div>
      )}

      {(page as any).immutable === true && (page as any).design_options?.page_type === 'hybrid' ? (
        <main
          className="flex-grow"
          style={themeVars as any}
          data-theme-mode={themeConfig?.mode === 'dark' ? 'dark' : 'light'}
        >
          {renderPageContent()}
        </main>
      ) : (page as any).immutable === true ? (
        <main
          className="flex-grow"
          style={themeVars as any}
          data-theme-mode={themeConfig?.mode === 'dark' ? 'dark' : 'light'}
        >
          {renderPageContent()}
        </main>
      ) : (
        <main
          className="flex-grow"
          style={themeVars as any}
          data-theme-mode={themeConfig?.mode === 'dark' ? 'dark' : 'light'}
        >
          {renderPageContent()}
        </main>
      )}

      <Footer />
      <ScrollToTopButton aria-label="Action" />
    </div>
  );
};

const DynamicPage: React.FC = () => {
  return <DynamicPageComponent />;
};

export default DynamicPage;
