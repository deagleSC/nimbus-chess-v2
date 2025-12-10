'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useGameStore } from '@/lib/store/useGameStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Calendar, Trophy, User } from 'lucide-react';
import { Chess } from 'chess.js';

interface SavedGame {
  id: string;
  pgn: string;
  created_at: string;
  analysis: any;
}

export default function HistoryPage() {
  const router = useRouter();
  const setPgn = useGameStore((state) => state.setPgn);
  const supabase = createClient();
  
  const [games, setGames] = useState<SavedGame[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchGames() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('games')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching games:', error);
      } else {
        setGames(data || []);
      }
      setLoading(false);
    }

    fetchGames();
  }, [supabase]);

  const loadGame = (gameId: string) => {
    router.push(`/analysis/${gameId}`);
  };

  const getGameDetails = (pgn: string) => {
    try {
        const chess = new Chess();
        chess.loadPgn(pgn);
        const header = chess.header();
        return {
            white: header['White'] || 'Unknown',
            black: header['Black'] || 'Unknown',
            result: header['Result'] || '*',
            date: header['Date'] || 'Unknown Date'
        };
    } catch {
        return { white: '?', black: '?', result: '?', date: '?' };
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        <h1 className="text-2xl font-bold">Analysis History</h1>
        
        {loading ? (
            <div className="flex justify-center p-8">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
        ) : games.length === 0 ? (
            <Card>
                <CardContent className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
                    <p className="mb-4">No analyzed games found.</p>
                    <Button onClick={() => router.push('/home')}>Import a Game</Button>
                </CardContent>
            </Card>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {games.map((game) => {
                    const details = getGameDetails(game.pgn);
                    return (
                        <Card 
                            key={game.id} 
                            className="cursor-pointer hover:shadow-md transition-shadow border-slate-200 dark:border-slate-800"
                            onClick={() => loadGame(game.id)}
                        >
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base font-semibold flex justify-between items-start">
                                    <div className="flex flex-col gap-1">
                                        <span className="flex items-center gap-1"><User className="w-3 h-3" /> {details.white}</span>
                                        <span className="flex items-center gap-1 text-muted-foreground"><User className="w-3 h-3" /> {details.black}</span>
                                    </div>
                                    <span className="text-sm font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">{details.result}</span>
                                </CardTitle>
                                <CardDescription className="flex items-center gap-2 text-xs pt-2">
                                    <Calendar className="w-3 h-3" /> {new Date(game.created_at).toLocaleDateString()}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-xs text-muted-foreground line-clamp-2">
                                    {game.analysis?.summary || 'No summary available.'}
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        )}
      </div>
    </div>
  );
}
