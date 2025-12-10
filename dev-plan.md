# Nimbus AI - Development Plan

## 1. Project Overview
**Nimbus AI** is an AI-powered chess expert application. It acts as a personal chess coach, analyzing games from Chess.com or PGN files to provide summaries, insights, key moments, and personalized puzzles.

## 2. Technology Stack
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **State Management**: Zustand
- **Chess Logic**: `chess.js` (Game rules/validation), `chess-web-api` (Chess.com data)
- **Visualization**: `react-chessboard`
- **AI**: Vercel AI SDK (`ai`), Vercel AI Elements (or equivalent streaming UI components), OpenAI/Anthropic Model.

## 3. Architecture & Data Flow

### 3.1 Data Acquisition
1.  **Chess.com Integration**:
    *   User inputs Chess.com username.
    *   Fetch recent archives using `chess-web-api`.
    *   User selects a game -> Fetch PGN.
2.  **Manual Import**:
    *   User uploads `.pgn` file or pastes text.
    *   Validate PGN using `chess.js`.

### 3.2 Analysis Pipeline (The "Brain")
*   **Input**: PGN History.
*   **Processing**:
    *   Send PGN to AI Model via Vercel AI SDK.
    *   **Prompt Strategy**: "Act as a Grandmaster Coach. Analyze this game. Identify: Summary, Good Moves, Mistakes, turning points (FENs), and generate 3 puzzles based on tactical misses."
*   **Output (Structured JSON)**:
    *   `summary`: string
    *   `goodPoints`: string[]
    *   `badPoints`: string[]
    *   `keyMoments`: Array<{ fen: string, description: string, type: 'critical' | 'brilliant' | 'blunder' }>
    *   `puzzles`: Array<{ fen: string, solution: string[], description: string }>

### 3.3 Frontend Architecture (The "Board")
*   **Store (`useGameStore`)**: Holds current game PGN, current move index, analysis data, and puzzle list.
*   **Components**:
    *   `ChessBoard`: Wrapper around `react-chessboard`. Handles move execution and visual markers (arrows for best moves).
    *   `AnalysisPanel`:
        *   Displays AI Stream (Summary).
        *   Navigate Key Moments (Clicking a moment updates the board FEN).
    *   `PuzzleView`:
        *   Interactive board for solving.
        *   "Get Hint" button (Thinking process streaming).

## 4. Development Roadmap

### Phase 1: Foundation & Setup
- Initialize Next.js project.
- Install core libraries: `chess.js`, `react-chessboard`, `zustand`, `shadcn-ui`.
- Set up basic layout and navigation.

### Phase 2: Game Ingestion
- Create `ChessService` for `chess-web-api`.
- Build "Import Game" UI (Username search + PGN paste).
- Visual Verification: Load a PGN onto the board.

### Phase 3: AI Coach Integration
- Setup Vercel AI SDK route (`api/analyze`).
- Design the "Coach" System Prompt.
- Implement streaming response for the analysis summary.
- Structure output parsing for Key Moments.

### Phase 4: Core Analysis UI
- Build the Split View: Board on Left, Analysis on Right.
- Implement "Key Moments" navigation (Click card -> Jump to position).
- Visual feedback (arrows/squares) on the board.

### Phase 5: Puzzles Engine
- Parse puzzle data from AI response.
- Create `Puzzles` page.
- Implement interactive solving mode (move validation vs solution).
- precise "Hint" generation using AI.

## 5. Directory Structure
```
src/
├── app/
│   ├── api/
│   │   └── chat/         # AI Endpoint
│   ├── dashboard/        # Main User Area
│   ├── puzzles/          # Puzzle Solving Interface
│   └── page.tsx          # Landing/Import
├── components/
│   ├── chess/
│   │   ├── Board.tsx     # react-chessboard wrapper
│   │   └── MoveList.tsx
│   ├── analysis/
│   │   ├── Summary.tsx
│   │   └── KeyMoments.tsx
│   └── ui/               # shadcn components
├── lib/
│   ├── chess-service.ts  # API wrappers
│   ├── hooks/
│   └── store/
│       └── useGameStore.ts
└── types/
    └── index.ts          # Game, Analysis, Puzzle types
```
