import { z } from 'zod';

export const KeyMomentSchema = z.object({
  fen: z.string(),
  moveSan: z.string().describe("The move that caused the moment (SAN)"),
  description: z.string(),
  type: z.enum(['brilliant', 'mistake', 'blunder', 'critical', 'good']),
  alternative: z.string().optional().describe("Better alternative move if mistake/blunder")
});

export const PuzzleSchema = z.object({
  fen: z.string(),
  solution: z.array(z.string()).describe("Sequence of moves to solve (SAN)"),
  description: z.string().describe("Why this is a puzzle"),
  rating: z.number().optional().describe("Estimated difficulty")
});

export const AnalysisSchema = z.object({
  summary: z.string().describe("Overall assessment of the game, playing style, and major themes."),
  whitePerformance: z.string().describe("Specific feedback for White"),
  blackPerformance: z.string().describe("Specific feedback for Black"),
  keyMoments: z.array(KeyMomentSchema).describe("List of critical turning points"),
  puzzles: z.array(PuzzleSchema).describe("Generated puzzles based on mistakes from the game")
});

export type AnalysisResult = z.infer<typeof AnalysisSchema>;
