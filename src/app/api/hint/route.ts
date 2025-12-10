import { google } from '@ai-sdk/google';
import { streamText } from 'ai';

export const maxDuration = 30;

export async function POST(req: Request) {
  const { fen, pgn } = await req.json();

  const result = streamText({
    model: google('gemini-2.0-flash'),
    prompt: `
      You are a chess coach helping a student solve a puzzle.
      
      Current FEN: ${fen}
      Game Context (PGN): ${pgn}
      
      Provide a subtle hint about the best move in the current position, WITHOUT explicitly stating the move coordinates or piece name if possible. Focus on the tactical theme or the area of the board.
      Keep it short (max 2 sentences).
    `,
  });

  return result.toTextStreamResponse();
}
