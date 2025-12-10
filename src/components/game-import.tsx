'use client';

import { useState } from 'react';
import { useGameStore } from '@/lib/store/useGameStore';
import { ChessService, ChessGame } from '@/lib/chess-service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Search, FileText, Download } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function GameImport() {
  const router = useRouter();
  const setPgn = useGameStore((state) => state.setPgn);
  const storedPgn = useGameStore((state) => state.pgn);
  
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [archives, setArchives] = useState<string[]>([]);
  const [games, setGames] = useState<ChessGame[]>([]);
  const [error, setError] = useState('');
  const [pgnInput, setPgnInput] = useState(storedPgn || '');

  const handleFetchArchives = async () => {
    if (!username) return;
    setLoading(true);
    setError('');
    setArchives([]); // Clear previous
    setGames([]);
    
    try {
      const archiveList = await ChessService.getArchives(username);
      // Sort archives reverse chronological
      setArchives(archiveList.reverse());
      
      // Auto-fetch most recent month
      if (archiveList.length > 0) {
        await handleFetchGames(archiveList[0]);
      }
    } catch (err) {
      setError('Failed to fetch archives. Check username.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFetchGames = async (archiveUrl: string) => {
    setLoading(true);
    try {
        const { year, month } = ChessService.parseArchiveUrl(archiveUrl);
        const fetchedGames = await ChessService.getGamesForMonth(username, year, month);
        setGames(fetchedGames.reverse()); // Newest first
    } catch (err) {
        setError('Failed to fetch games.');
    } finally {
        setLoading(false);
    }
  };

  const loadGame = (pgn: string) => {
    setPgn(pgn);
    router.push('/analysis'); // or wherever the analysis happens
  };

  return (
    <Card className="w-full mx-auto shadow-xl border-slate-200 dark:border-slate-800">
      <CardHeader>
        <CardTitle className="text-2xl font-bold flex items-center gap-2">
            <Download className="w-6 h-6" /> Import Game
        </CardTitle>
        <CardDescription>
          Analyze your games from Chess.com or paste a PGN directly.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="chesscom" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="chesscom">Chess.com</TabsTrigger>
            <TabsTrigger value="pgn">Paste PGN</TabsTrigger>
          </TabsList>
          
          <TabsContent value="chesscom" className="space-y-4">
            <div className="flex gap-2">
              <Input 
                placeholder="Chess.com Username" 
                value={username} 
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleFetchArchives()}
              />
              <Button onClick={handleFetchArchives} disabled={loading}>
                {loading ? <Loader2 className="animate-spin" /> : <Search />}
              </Button>
            </div>
            
            {error && <p className="text-red-500 text-sm">{error}</p>}
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[400px]">
              <div className="md:col-span-1 border rounded-md p-2">
                  <h3 className="font-semibold mb-2 text-sm text-muted-foreground">Archives</h3>
                  <ScrollArea className="h-[350px]">
                      {archives.length === 0 && <p className="text-sm text-muted-foreground p-2">No archives found.</p>}
                      {archives.map((arch) => {
                          const { year, month } = ChessService.parseArchiveUrl(arch);
                          return (
                              <Button 
                                key={arch} 
                                variant="ghost" 
                                className="w-full justify-start text-sm mb-1"
                                onClick={() => handleFetchGames(arch)}
                              >
                                {year}/{month.toString().padStart(2, '0')}
                              </Button>
                          );
                      })}
                  </ScrollArea>
              </div>
              
              <div className="md:col-span-2 border rounded-md p-2">
                  <h3 className="font-semibold mb-2 text-sm text-muted-foreground">Games</h3>
                  <ScrollArea className="h-[350px]">
                      {games.length === 0 && <p className="text-sm text-muted-foreground p-2">Select an archive to view games.</p>}
                      {games.map((game, idx) => (
                          <div 
                            key={idx} 
                            className="p-3 border-b last:border-0 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors flex justify-between items-center"
                            onClick={() => loadGame(game.pgn)}
                          >
                            <div className="text-sm">
                                <span className={game.white.result === 'win' ? 'font-bold text-green-600' : ''}>⬜ {game.white.username} ({game.white.rating})</span>
                                <br/>
                                <span className={game.black.result === 'win' ? 'font-bold text-green-600' : ''}>⬛ {game.black.username} ({game.black.rating})</span>
                            </div>
                            <div className="text-xs text-muted-foreground text-right">
                                {game.time_control}<br/>
                                {new Date(game.end_time * 1000).toLocaleDateString()}
                            </div>
                          </div>
                      ))}
                  </ScrollArea>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="pgn">
            <div className="space-y-4">
                <Textarea 
                    placeholder="[Event '...'] ..." 
                    className="h-[300px] font-mono text-sm"
                    value={pgnInput}
                    onChange={(e) => setPgnInput(e.target.value)}
                />
                <Button className="w-full" onClick={() => loadGame(pgnInput)} disabled={!pgnInput}>
                    <FileText className="mr-2 h-4 w-4" /> Analyze Game
                </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
