'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useGameStore } from '@/lib/store/useGameStore';
import { Board } from '@/components/chess/Board';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function AnalysisDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const setPgn = useGameStore((state) => state.setPgn);
  const supabase = createClient();
  
  const [loading, setLoading] = useState(true);
  const [game, setGame] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchGame() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth/login');
        return;
      }

      const { data, error } = await supabase
        .from('games')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Error fetching game:', error);
        setError('Game not found');
      } else {
        setGame(data);
        setPgn(data.pgn);
      }
      setLoading(false);
    }

    fetchGame();
  }, [id, supabase, router, setPgn]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4">
        <div className="max-w-7xl mx-auto flex flex-col gap-4">
          <Button variant="outline" size="sm" onClick={() => router.push('/history')}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to History
          </Button>
          <Card>
            <CardContent className="p-12 text-center text-muted-foreground">
              {error || 'Game not found'}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const analysis = game.analysis;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4">
      <div className="max-w-7xl mx-auto flex flex-col gap-4 pb-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => router.push('/history')}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to History
          </Button>
          <h1 className="text-xl font-bold">Saved Analysis</h1>
        </div>

        {/* Main Content: Split View */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-140px)] min-h-[600px]">
          {/* Left: Board */}
          <div className="flex items-center justify-center bg-white dark:bg-slate-900 rounded-xl shadow-sm border p-4 h-min">
            <div className="h-fit w-full aspect-square">
              <Board />
            </div>
          </div>

          {/* Right: Analysis Panel */}
          <div className="h-full">
            <Card className="h-full flex flex-col">
              <CardHeader className="pb-2">
                <CardTitle>Analysis</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 overflow-hidden p-0">
                <ScrollArea className="h-full p-4">
                  {analysis?.summary && (
                    <div className="mb-6">
                      <h3 className="font-semibold text-lg mb-2">Summary</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {analysis.summary}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-md">
                      <h4 className="font-medium mb-1">White</h4>
                      <p className="text-xs text-muted-foreground">{analysis?.whitePerformance}</p>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-md">
                      <h4 className="font-medium mb-1">Black</h4>
                      <p className="text-xs text-muted-foreground">{analysis?.blackPerformance}</p>
                    </div>
                  </div>

                  <Tabs defaultValue="moments">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="moments">Key Moments</TabsTrigger>
                      <TabsTrigger value="puzzles">Puzzles</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="moments" className="space-y-3 mt-4">
                      {analysis?.keyMoments?.map((moment: any, idx: number) => (
                        <div key={idx} className="border rounded-lg p-3 text-sm">
                          <div className="font-medium">{moment.moveSan}</div>
                          <p className="text-xs text-muted-foreground mt-1">{moment.description}</p>
                        </div>
                      ))}
                    </TabsContent>
                    
                    <TabsContent value="puzzles" className="space-y-3 mt-4">
                      {analysis?.puzzles?.map((puzzle: any, idx: number) => (
                        <div key={idx} className="border rounded-lg p-3 text-sm">
                          <h4 className="font-medium mb-1">Puzzle #{idx + 1}</h4>
                          <p className="text-xs text-muted-foreground">{puzzle.description}</p>
                        </div>
                      ))}
                    </TabsContent>
                  </Tabs>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
