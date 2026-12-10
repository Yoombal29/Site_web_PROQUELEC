import React, { useEffect, useState, createContext, useContext } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CommandPalette } from './CommandPalette';
import { LanguageSwitcher } from './LanguageSwitcher';
import { RuntimeBanner } from '@/engine/runtime';
import { MessageCircle } from 'lucide-react';

import { useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';

const GlobalHeaderCtx = createContext<{ hide: boolean; setHide: (v: boolean) => void }>({ hide: false, setHide: () => {} });
export const useGlobalHeader = () => useContext(GlobalHeaderCtx);
declare global {
  interface Window {
    __LAST_REDIRECT_REASON?: string;
  }
}

// DEBUG: Surveille les redirections vers /connexion
function useNavDebug() {
  const loc = useLocation();
  const previousUrlRef = React.useRef(typeof window !== 'undefined' ? window.location.href : '');

  React.useEffect(() => {
    const currentUrl = window.location.href;
    if (loc.pathname === '/connexion') {
      const tokenPresent = !!localStorage.getItem('token');
      const reason =
        window.__LAST_REDIRECT_REASON ||
        (tokenPresent
          ? 'Route protegee: session non valide malgre un token local'
          : 'Route protegee: aucun token local');
      const previousPage =
        previousUrlRef.current && previousUrlRef.current !== currentUrl
          ? previousUrlRef.current
          : document.referrer || '(direct)';

      console.log(
        '%c[DEBUG] Redirection vers /connexion',
        'color:red;font-size:16px;font-weight:bold',
      );
      console.log('  Page precedente:', previousPage);
      console.log('  Token present:', tokenPresent);
      console.log('  Raison declaree:', reason);
      console.log('  Stack:', new Error().stack);
    }
    previousUrlRef.current = currentUrl;
  }, [loc.hash, loc.pathname, loc.search]);
}

export const MainLayout = ({ children }: { children: React.ReactNode }) => {
  useNavDebug();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [hideGlobalHeader, setHideGlobalHeader] = useState(false);

  useEffect(() => {
    let es: EventSource | null = null;
    try {
      es = new EventSource('/api/events');

      const invalidateAllPages = (payload: Record<string, unknown> | null) => {
        queryClient.invalidateQueries({ queryKey: ['dynamic-routes'] });
        queryClient.invalidateQueries({ queryKey: ['pages'] });
        if (payload?.slug && typeof payload.slug === 'string') {
          queryClient.invalidateQueries({ queryKey: ['dynamic-page', payload.slug] });
        }
      };

      const parsePayload = (e: MessageEvent): Record<string, unknown> | null => {
        try {
          return JSON.parse(e.data);
        } catch {
          return null;
        }
      };

      es.addEventListener('page:created', (e: MessageEvent) => {
        const payload = parsePayload(e);
        invalidateAllPages(payload);
      });
      es.addEventListener('page:updated', (e: MessageEvent) => {
        const payload = parsePayload(e);
        invalidateAllPages(payload);
      });
      es.addEventListener('page:deleted', () => {
        queryClient.invalidateQueries({ queryKey: ['dynamic-routes'] });
        queryClient.invalidateQueries({ queryKey: ['pages'] });
      });

      es.addEventListener('theme:updated', () => {
        queryClient.invalidateQueries({ queryKey: ['liveSettings'] });
        queryClient.invalidateQueries({ queryKey: ['theme-settings'] });
      });

      const mediaHandler = () => {
        queryClient.invalidateQueries({ queryKey: ['media-files'] });
        queryClient.invalidateQueries({ queryKey: ['gallery-items'] });
      };
      es.addEventListener('media:uploaded', mediaHandler);
      es.addEventListener('media:renamed', mediaHandler);
      es.addEventListener('media:deleted', mediaHandler);

      es.addEventListener('cache:purged', () => {
        queryClient.invalidateQueries();
      });

      es.onerror = (err) => {
        // reconnect handled by browser; just log
        console.warn('EventSource error', err);
      };
    } catch (err) {
      console.warn('SSE not available', err);
    }

    return () => {
      if (es) {
        try {
          es.close();
        } catch {
          /* ignore close errors */
        }
      }
    };
  }, [queryClient]);

  return (
    <GlobalHeaderCtx.Provider value={{ hide: hideGlobalHeader, setHide: setHideGlobalHeader }}>
      <RuntimeBanner />
      {!hideGlobalHeader && <Header />}
      <CommandPalette />
      <div className="fixed top-4 right-4 z-40 opacity-90 hover:opacity-100 transition-opacity">
        <LanguageSwitcher />
      </div>

      {/* Floating KEBE assistant button */}
      <button
        onClick={() => navigate('/expert-kebe')}
        className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-xl bg-proqblue text-white shadow-lg shadow-proqblue/30 hover:bg-proqblue-dark hover:scale-[1.03] transition-all duration-200 flex items-center justify-center"
        title="Posez votre question à l'Assistant PROQUELEC"
      >
        <MessageCircle className="w-5 h-5" />
      </button>

      {children}
      {!hideGlobalHeader && <Footer />}
    </GlobalHeaderCtx.Provider>
  );
};
