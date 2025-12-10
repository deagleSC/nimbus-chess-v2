'use client';

import { Chessboard } from 'react-chessboard';
import { useGameStore } from '@/lib/store/useGameStore';

export function Board() {
  const fen = useGameStore((state) => state.fen);
  const orientation = useGameStore((state) => state.orientation);
  // We can add interactive move handling later
  
  return (
    <div className="w-full max-w-[600px] aspect-square shadow-xl rounded-lg overflow-hidden">
      <Chessboard 
        options={{
          position: fen,
          boardOrientation: orientation,
          darkSquareStyle: { backgroundColor: '#779954' },
          lightSquareStyle: { backgroundColor: '#e9edcc' }
        }}
      />
    </div>
  );
}
