'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Anchor, Loader2 } from 'lucide-react';

export default function SignInPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authMode, setAuthMode] = useState<'skip' | 'clerk'>('skip');

  useEffect(() => {
    // Check auth mode
    const checkAuthMode = async () => {
      try {
        const response = await fetch('/api/health');
        const data = await response.json();
        setAuthMode(data.authMode || 'skip');
      } catch {
        setAuthMode('skip');
      }
      setLoading(false);
    };
    checkAuthMode();
  }, []);

  useEffect(() => {
    // Auto-redirect if in skip mode
    if (!loading && authMode === 'skip') {
      router.push('/');
    }
  }, [loading, authMode, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-slate-600" />
          <p className="text-sm text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  // In skip mode, show a simple sign-in prompt
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-3 rounded-lg bg-gradient-to-br from-slate-800 to-slate-700 shadow-lg w-fit">
            <Anchor className="h-8 w-8 text-amber-400" />
          </div>
          <CardTitle className="text-2xl">BrightStar Technologies</CardTitle>
          <CardDescription>Marine Engineering Sales Agent</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center text-sm text-slate-600 dark:text-slate-400">
            Development mode is enabled. Click below to access the dashboard.
          </p>
          <Button 
            className="w-full bg-slate-800 hover:bg-slate-700"
            onClick={() => router.push('/')}
          >
            Go to Dashboard
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
