'use client';

import { useGameStore } from '@/lib/store/useGameStore';
import { PuzzleBoard } from '@/components/puzzles/PuzzleBoard';
import { HintButton } from '@/components/puzzles/HintButton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, ArrowRight, Trophy } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Chess } from 'chess.js';

export default function PuzzlesPage() {
    const router = useRouter();
    const allPuzzles = useGameStore((state) => state.puzzles) || [];
    const pgn = useGameStore((state) => state.pgn);
    
    // Filter out invalid puzzles
    const puzzles = allPuzzles.filter(puzzle => {
        try {
            new Chess(puzzle.fen);
            return true;
        } catch (e) {
            console.warn('Skipping invalid puzzle:', puzzle.fen);
            return false;
        }
    });
    
    const [currentIndex, setCurrentIndex] = useState(0);

    const currentPuzzle = puzzles[currentIndex];

    // If no puzzles, redirect or show message
    if (!currentPuzzle) {
        return (
             <div className="min-h-screen flex items-center justify-center p-4">
                <Card className="w-full max-w-md text-center">
                    <CardHeader>
                        <CardTitle>No Puzzles Found</CardTitle>
                        <CardDescription>Analyze a game first to generate puzzles.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={() => router.push('/analysis')}>Back to Dashboard</Button>
                    </CardContent>
                </Card>
             </div>
        );
    }

    const nextPuzzle = () => {
        if (currentIndex < puzzles.length - 1) {
            setCurrentIndex(prev => prev + 1);
        }
    };

    const prevPuzzle = () => {
        if (currentIndex > 0) {
            setCurrentIndex(prev => prev - 1);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6">
            <div className="max-w-7xl mx-auto flex flex-col gap-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="sm" onClick={() => router.push('/analysis')}>
                        <ArrowLeft className="mr-2 w-4 h-4" /> Back
                    </Button>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <Trophy className="text-yellow-500" /> Tactics Trainer
                    </h1>
                </div>

                {/* Main Content: Split View */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-180px)] min-h-[600px]">
                    {/* Left: Puzzle Board */}
                    <div className="flex items-center justify-center bg-white dark:bg-slate-900 rounded-xl shadow-sm border p-4 h-min">
                        <div className="h-fit w-full aspect-square">
                            <PuzzleBoard 
                                fen={currentPuzzle.fen} 
                                solution={currentPuzzle.solution} 
                                onSolved={() => {
                                    // Optional: Celebrate
                                }}
                            />
                        </div>
                    </div>

                    {/* Right: Puzzle Info */}
                    <div className="h-full">
                        <Card className="h-full flex flex-col">
                            <CardHeader>
                                <CardTitle>Puzzle #{currentIndex + 1} of {puzzles.length}</CardTitle>
                                <CardDescription className="text-base">{currentPuzzle.description}</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4 flex-1">
                                <div className="flex justify-between items-center text-sm text-muted-foreground">
                                    <span>Difficulty: {currentPuzzle.rating || 'Medium'}</span>
                                    <span className="font-medium text-foreground">
                                        {currentPuzzle.fen.split(' ')[1] === 'w' ? 'White to Move' : 'Black to Move'}
                                    </span>
                                </div>
                                
                                {/* <HintButton fen={currentPuzzle.fen} pgn={pgn} /> */}

                                <div className="flex gap-2 pt-4">
                                    <Button 
                                        variant="outline" 
                                        className="flex-1" 
                                        onClick={prevPuzzle}
                                        disabled={currentIndex === 0}
                                    >
                                        <ArrowLeft className="mr-2 w-4 h-4" /> Prev
                                    </Button>
                                    <Button 
                                        className="flex-1" 
                                        onClick={nextPuzzle}
                                        disabled={currentIndex === puzzles.length - 1}
                                    >
                                        Next <ArrowRight className="ml-2 w-4 h-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
