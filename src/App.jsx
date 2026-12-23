import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from './components/ui/ToastProvider';
import { AppRouter } from './routes/AppRouter';
import { isSupabaseConfigured, supabase } from './lib/supabaseClient';
import { erpService } from './services/apiClient';
import { useAppStore } from './store/useAppStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000,
      refetchOnWindowFocus: false,
    },
  },
});

function SupabaseAuthSync() {
  const { setAuthenticatedUser, logout } = useAppStore();

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    let mounted = true;
    erpService
      .getMe()
      .then((user) => {
        if (mounted && user) {
          setAuthenticatedUser(user);
        }
      })
      .catch(() => {});

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        localStorage.removeItem('vanguard_token');
        logout();
        return;
      }
      if (session?.access_token) {
        localStorage.setItem('vanguard_token', session.access_token);
        erpService
          .getMe()
          .then((user) => {
            if (mounted && user) {
              setAuthenticatedUser(user);
            }
          })
          .catch(() => {});
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [setAuthenticatedUser, logout]);

  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ToastProvider>
          <SupabaseAuthSync />
          <AppRouter />
        </ToastProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
