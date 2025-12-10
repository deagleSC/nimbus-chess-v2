import { google } from '@ai-sdk/google';
import { streamObject } from 'ai';
import { AnalysisSchema } from '@/lib/types/analysis';

export const maxDuration = 60;

export async function POST(req: Request) {
  const { pgn } = await req.json();

  if (!pgn) {
    return new Response('Missing PGN', { status: 400 });
  }

  const result = streamObject({
    model: google('gemini-2.0-flash'),
    schema: AnalysisSchema,
    prompt: `
      You are an expert Grandmaster Chess Coach (Nimbus AI). 
      Analyze the following chess game provided in PGN format.
      
      Your goal is to help the student improve by identifying key turning points, mistakes, and opportunities.
      
      Please provide:
      1. A concise overall summary of the game.
      2. Specific feedback for White and Black.
      3. A list of "Key Moments" (Turning points, brilliant moves, or critical mistakes). For each, provide the FEN, the move played (SAN), and a description.
      4. A list of 3 Puzzles derived from this game where the player missed a tactic or a better move. Provide the solution sequence.

      PGN:
      ${pgn}
    `,
  });

  return result.toTextStreamResponse();
}
