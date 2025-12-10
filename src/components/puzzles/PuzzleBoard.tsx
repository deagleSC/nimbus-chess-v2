'use client';

import { useState, useEffect } from 'react';
import { Chess, Move } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { useGameStore } from '@/lib/store/useGameStore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';

interface PuzzleBoardProps {
  fen: string;
  solution: string[]; // SAN moves sequence
  onSolved: () => void;
}

export function PuzzleBoard({ fen, solution, onSolved }: PuzzleBoardProps) {
  const [game, setGame] = useState(() => {
    try {
      return new Chess(fen);
    } catch (e) {
      console.error('Invalid FEN:', fen, e);
      return new Chess(); // Return default starting position
    }
  });
  const [moveIndex, setMoveIndex] = useState(0);
  const [status, setStatus] = useState<'playing' | 'correct' | 'wrong'>('playing');
  
  // Reset game when puzzle changes
  useEffect(() => {
    try {
      const newGame = new Chess(fen);
      setGame(newGame);
      setMoveIndex(0);
      setStatus('playing');
    } catch (e) {
      console.error('Invalid FEN on update:', fen, e);
    }
  }, [fen]);

  const onDrop = ({ sourceSquare, targetSquare }: { sourceSquare: string, targetSquare: string | null }) => {
    if (status !== 'playing' || !targetSquare) return false;

    const moveAttempt = {
      from: sourceSquare,
      to: targetSquare,
      promotion: 'q',
    };

    try {
      // Check if move is legal
      const tempGame = new Chess(game.fen());
      const move = tempGame.move(moveAttempt);
      
      if (!move) return false;

      // Check if matches solution
      const expectedMoveSan = solution[moveIndex];
      if (move.san === expectedMoveSan) {
        // Correct move
        const newGame = new Chess(game.fen());
        newGame.move(moveAttempt);
        setGame(newGame);
        
        const nextIndex = moveIndex + 1;
        setMoveIndex(nextIndex);

        if (nextIndex >= solution.length) {
            setStatus('correct');
            onSolved();
        } else {
            // Computer responds automatically with next move in solution
            setTimeout(() => {
                const computerMoveSan = solution[nextIndex];
                newGame.move(computerMoveSan);
                setGame(new Chess(newGame.fen()));
                setMoveIndex(nextIndex + 1);
            }, 300);
        }
        return true;
      } else {
        // Wrong move
        setStatus('wrong');
        setTimeout(() => setStatus('playing'), 1000);
        return false;
      }
    } catch (e) {
      return false;
    }
  };

  return (
    <div className='flex flex-col gap-4'>
      <Button 
        variant="outline" 
        className="w-fit"
        onClick={() => {
            setGame(new Chess(fen));
            setMoveIndex(0);
            setStatus('playing');
        }}
      >
        <RotateCcw className="w-4 h-4" />
      </Button>
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-full aspect-square">
        <Chessboard 
            options={{
                position: game.fen(),
                onPieceDrop: onDrop,
                boardOrientation: game.turn() === 'w' ? 'white' : 'black', // Usually puzzles are from perspective of side to move
                boardStyle: {
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                },
                // Visual feedback
                darkSquareStyle: status === 'wrong' ? { backgroundColor: '#ef4444' } : undefined, // Flash red on wrong
                
            }}
        />
        {status === 'correct' && (
            <div className="absolute inset-0 z-10 bg-green-500/20 flex items-center justify-center rounded-lg backdrop-blur-sm animate-in fade-in">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-2xl flex flex-col items-center gap-2">
                    <CheckCircle2 className="w-12 h-12 text-green-500" />
                    <h3 className="text-xl font-bold text-green-600">Solved!</h3>
                </div>
            </div>
        )}
         {status === 'wrong' && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
                 <div className="bg-red-500 text-white px-4 py-2 rounded-full shadow-lg font-bold flex items-center gap-2 animate-bounce">
                    <XCircle className="w-5 h-5" /> Wrong Move
                 </div>
            </div>
        )}
      </div>
    </div>
    </div>
  );
}
