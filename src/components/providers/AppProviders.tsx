'use client';

import { ReactNode, useState, useEffect } from 'react';
import { QueryProvider } from '@/components/providers/QueryProvider';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ThemeProvider } from 'next-themes';

// Check if Clerk is configured
const isClerkConfigured = () => {
  const key = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  return key && key.length > 0 && key !== 'pk_test_your_key_here';
};

// Development mode auth bypass component
function DevAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{
    id: string;
    email: string;
    name: string;
  } | null>(null);

  useEffect(() => {
    // Simulate a logged-in user in development
    setUser({
      id: 'dev-user-1',
      email: 'admin@brightstar.bh',
      name: 'Development User',
    });
  }, []);

  return (
    <div className="min-h-screen">
      {children}
    </div>
  );
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [useClerk, setUseClerk] = useState<boolean | null>(null);

  useEffect(() => {
    // Check on client side if Clerk should be used
    const clerkEnabled = isClerkConfigured() && process.env.AUTH_MODE === 'clerk';
    setUseClerk(clerkEnabled);
  }, []);

  // Show loading state while determining auth mode
  if (useClerk === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-slate-800" />
          <p className="text-sm text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Use development auth bypass if Clerk is not configured
  if (!useClerk) {
    return (
      <DevAuthProvider>
        <ErrorBoundary>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <QueryProvider>
              {children}
            </QueryProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </DevAuthProvider>
    );
  }

  // Dynamically import Clerk provider when needed
  // This is done via dynamic import to avoid errors when Clerk is not configured
  return <ClerkProviders>{children}</ClerkProviders>;
}

// Separate component for Clerk providers
function ClerkProviders({ children }: { children: ReactNode }) {
  const [ClerkProvider, setClerkProvider] = useState<React.ComponentType<{ children: ReactNode }> | null>(null);

  useEffect(() => {
    // Dynamic import of Clerk
    import('@clerk/nextjs').then((module) => {
      const Provider = module.ClerkProvider;
      setClerkProvider(() => ({ children }: { children: ReactNode }) => (
        <Provider>
          <ErrorBoundary>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              disableTransitionOnChange
            >
              <QueryProvider>
                {children}
              </QueryProvider>
            </ThemeProvider>
          </ErrorBoundary>
        </Provider>
      ));
    }).catch((error) => {
      console.error('Failed to load Clerk:', error);
      // Fallback handled by parent component
    });
  }, []);

  if (!ClerkProvider) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-slate-800" />
      </div>
    );
  }

  return <ClerkProvider>{children}</ClerkProvider>;
}
