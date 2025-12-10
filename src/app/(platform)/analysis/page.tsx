'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/lib/store/useGameStore';
import { Board } from '@/components/chess/Board';
import { AnalysisPanel } from '@/components/analysis/AnalysisPanel';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const pgn = useGameStore((state) => state.pgn);

  useEffect(() => {
    if (!pgn) {
        // router.push('/'); // Uncomment this in production to force flow
    }
  }, [pgn, router]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={() => router.push('/home')}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            <h1 className="text-2xl font-bold">Game Analysis</h1>
        </div>

        {/* Main Content: Split View */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-180px)] min-h-[600px]">
            {/* Left: Board */}
            <div className="flex items-center justify-center bg-white dark:bg-slate-900 rounded-xl shadow-sm border p-4 h-min">
                <div className="h-fit w-full aspect-square">
                    <Board />
                </div>
            </div>

            {/* Right: Analysis Panel */}
            <div className="h-full">
                <AnalysisPanel />
            </div>
        </div>
      </div>
    </div>
  );
}
