import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Chess } from 'chess.js';

interface GameState {
  pgn: string;
  fen: string;
  orientation: 'white' | 'black';
  history: string[]; // LAN or identifying moves
  currentMoveIndex: number;
  
  // Puzzles
  puzzles: any[]; // Using 'any' briefly, should import Puzzle type
  currentPuzzleIndex: number;

  // Actions
  setPgn: (pgn: string) => void;
  setPuzzles: (puzzles: any[]) => void;
  setPuzzleIndex: (index: number) => void;
  setOrientation: (orientation: 'white' | 'black') => void;
  reset: () => void;
  makeMove: (move: string | { from: string; to: string; promotion?: string }) => boolean;
  goToMove: (index: number) => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      pgn: '',
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      orientation: 'white',
      history: [],
      currentMoveIndex: -1,
      
      puzzles: [],
      currentPuzzleIndex: 0,

      setPuzzles: (puzzles) => set({ puzzles, currentPuzzleIndex: 0 }),
      setPuzzleIndex: (index) => set({ currentPuzzleIndex: index }),

      setPgn: (pgn: string) => {
        try {
          const game = new Chess();
          game.loadPgn(pgn);
          set({ 
            pgn, 
            fen: game.fen(), 
            history: game.history({ verbose: true }).map(m => m.lan), 
            currentMoveIndex: game.history().length - 1 
          });
        } catch (e) {
          console.error("Invalid PGN", e);
        }
      },

      setOrientation: (orientation) => set({ orientation }),

      reset: () => set({ 
        pgn: '', 
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        history: [],
        currentMoveIndex: -1
      }),

      makeMove: (move) => {
        return false; 
      },

      goToMove: (index) => {
        const { pgn } = get();
        const game = new Chess();
        game.loadPgn(pgn);
        const history = game.history();
        
        if (index < -1 || index >= history.length) return;

        const tempGame = new Chess();
        for (let i = 0; i <= index; i++) {
            tempGame.move(history[i]);
        }
        set({ fen: tempGame.fen(), currentMoveIndex: index });
      }
    }),
    {
      name: 'nimbus-game-storage',
    }
  )
);
