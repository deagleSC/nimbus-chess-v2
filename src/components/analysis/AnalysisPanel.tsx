'use client';

import { experimental_useObject as useObject } from '@ai-sdk/react';
import { AnalysisResult, AnalysisSchema } from '@/lib/types/analysis';
import { useGameStore } from '@/lib/store/useGameStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Lightbulb, AlertTriangle, Crosshair } from 'lucide-react';

import { createClient } from '@/lib/supabase/client';

export function AnalysisPanel() {
  const pgn = useGameStore((state) => state.pgn);
  const setPuzzles = useGameStore((state) => state.setPuzzles);
  const supabase = createClient();
  
  const { object, submit, isLoading, error } = useObject({
    api: '/api/analyze',
    schema: AnalysisSchema,
    onFinish: async (result) => {
        if (result.object?.puzzles) {
            setPuzzles(result.object.puzzles);
            
            // Save to Supabase
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                try {
                    console.log("Saving game to Supabase...", { user_id: user.id, pgn_length: pgn.length });
                    // Insert game
                    const { data: gameData, error: gameError } = await supabase
                        .from('games')
                        .insert({
                            user_id: user.id,
                            pgn: pgn,
                            analysis: result.object
                        })
                        .select()
                        .single();

                    if (gameError) {
                         console.error("Game insert error:", gameError);
                         throw gameError;
                    }

                    console.log("Game saved:", gameData);

                    // Insert puzzles
                    if (gameData && result.object.puzzles.length > 0) {
                        const puzzlesToInsert = result.object.puzzles.map((p: any) => ({
                            game_id: gameData.id,
                            user_id: user.id,
                            fen: p.fen,
                            solution: p.solution,
                            description: p.description,
                            rating: p.rating ? Math.round(Number(p.rating)) : undefined
                        }));
                        
                        const { error: puzzleError } = await supabase
                            .from('puzzles')
                            .insert(puzzlesToInsert);
                        
                        if (puzzleError) {
                            console.error("Puzzle insert error:", puzzleError);
                            throw puzzleError;
                        }
                        console.log("Puzzles saved to Supabase!", puzzlesToInsert.length);
                    }
                } catch (e: any) {
                    console.error("Failed to save to Supabase. Full Error:", JSON.stringify(e, null, 2));
                    console.error("Error object:", e);
                    if (e.message) console.error("Error message:", e.message);
                    if (e.details) console.error("Error details:", e.details);
                    if (e.hint) console.error("Error hint:", e.hint);
                }
            }
        }
    }
  });

  const runAnalysis = () => {
    if (!pgn) return;
    submit({ pgn });
  };

  // If no analysis yet, show start button
  if (!object && !isLoading) {
    return (
      <Card className="h-full flex flex-col w-full h-full p-6">
        <CardHeader>
          <CardTitle>AI Coach Ready</CardTitle>
          <CardDescription>Get a grandmaster-level analysis of your game.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={runAnalysis} size="lg" disabled={!pgn}>
            Analyze Game
          </Button>
          {error && <p className="text-red-500 mt-2">Error: {error.message}</p>}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="flex justify-between items-center">
            Analysis
            {isLoading && <Loader2 className="animate-spin w-4 h-4 text-muted-foreground" />}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-0">
        <ScrollArea className="h-full p-4">
            {object?.summary && (
                <div className="mb-6">
                    <h3 className="font-semibold text-lg mb-2">Summary</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                        {object.summary}
                    </p>
                </div>
            )}

            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-md">
                    <h4 className="font-medium mb-1">White</h4>
                    <p className="text-xs text-muted-foreground">{object?.whitePerformance}</p>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-md">
                    <h4 className="font-medium mb-1">Black</h4>
                    <p className="text-xs text-muted-foreground">{object?.blackPerformance}</p>
                </div>
            </div>

            <Tabs defaultValue="moments">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="moments">Key Moments</TabsTrigger>
                    <TabsTrigger value="puzzles">Puzzles</TabsTrigger>
                </TabsList>
                
                <TabsContent value="moments" className="space-y-3 mt-4">
                    {object?.keyMoments?.map((moment, idx) => {
                        if (!moment) return null;
                        return (
                        <div key={idx} className="border rounded-lg p-3 text-sm flex gap-3 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer transition">
                           <div className="mt-1">
                                {moment.type === 'brilliant' && <Lightbulb className="w-5 h-5 text-yellow-500" />}
                                {moment.type === 'mistake' && <AlertTriangle className="w-5 h-5 text-orange-500" />}
                                {moment.type === 'blunder' && <AlertTriangle className="w-5 h-5 text-red-500" />}
                                {moment.type === 'critical' && <Crosshair className="w-5 h-5 text-blue-500" />}
                           </div>
                           <div>
                                <div className="font-medium flex gap-2">
                                    <span>{moment.moveSan}</span>
                                    <span className="text-xs uppercase bg-slate-100 dark:bg-slate-800 px-1 rounded text-muted-foreground">{moment.type}</span>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">{moment.description}</p>
                           </div>
                        </div>
                        );
                    })}
                </TabsContent>
                
                <TabsContent value="puzzles" className="space-y-3 mt-4">
                    {object?.puzzles?.map((puzzle, idx) => {
                        if (!puzzle) return null;
                        return (
                        <div key={idx} className="border rounded-lg p-3 text-sm">
                             <h4 className="font-medium mb-1">Puzzle #{idx + 1}</h4>
                             <p className="text-xs text-muted-foreground">{puzzle.description}</p>
                             {/* Link to Puzzles page, setting the index */}
                             <Button 
                                variant="link" 
                                className="p-0 h-auto text-xs mt-2"
                                onClick={() => {
                                    /* Ideally we navigate and set index. 
                                       For now direct navigation, store should be populated via onFinish */
                                     window.location.href = '/puzzles';
                                }}
                             >
                                Solve Now &rarr;
                             </Button>
                        </div>
                        );
                    })}
                </TabsContent>
            </Tabs>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
