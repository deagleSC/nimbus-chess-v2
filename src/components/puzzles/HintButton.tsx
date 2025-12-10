'use client';

import { useState } from 'react';
import { useCompletion } from '@ai-sdk/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Lightbulb, Loader2 } from 'lucide-react';

interface HintButtonProps {
    fen: string;
    pgn: string; // Context for better hints
}

export function HintButton({ fen, pgn }: HintButtonProps) {
    const [showHint, setShowHint] = useState(false);
    
    const { completion, complete, isLoading } = useCompletion({
        api: '/api/hint',
    });

    const handleGetHint = () => {
        setShowHint(true);
        if (!completion) {
             complete(JSON.stringify({ fen, pgn }));
        }
    };

    return (
        <div className="w-full max-w-[500px]">
            {!showHint ? (
                 <Button onClick={handleGetHint} variant="secondary" className="w-full">
                    <Lightbulb className="mr-2 w-4 h-4" /> Get AI Hint
                 </Button>
            ) : (
                <Card className="bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900">
                    <CardContent className="p-4">
                        <div className="flex items-start gap-2">
                            <Lightbulb className="w-5 h-5 text-amber-500 mt-1 shrink-0" />
                            <div className="text-sm text-amber-900 dark:text-amber-100 italic">
                                {isLoading && !completion ? (
                                    <div className="flex items-center gap-2">
                                        <Loader2 className="animate-spin w-4 h-4" /> Thinking...
                                    </div>
                                ) : (
                                    completion
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
