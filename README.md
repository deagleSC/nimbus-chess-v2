# Nimbus AI ♟️

An AI-powered chess learning platform that helps you analyze your games, identify mistakes, and improve through personalized puzzles.

## ✨ Features

- **🎮 Game Import**: Import games from Chess.com or paste PGN directly
- **🤖 AI Analysis**: Get grandmaster-level analysis powered by Google Gemini
- **🧩 Personalized Puzzles**: Generate custom puzzles based on your mistakes
- **📊 Analysis History**: Save and review all your analyzed games
- **🎯 Tactics Trainer**: Practice with interactive puzzle solving
- **🌓 Dark Mode**: Beautiful greenish theme with dark mode support
- **🔐 Authentication**: Secure user accounts with Supabase

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- A [Google Gemini API key](https://aistudio.google.com/app/apikey)
- A [Supabase](https://supabase.com) project

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nimbus-chess-v2
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in your credentials:
   ```env
   GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key_here
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Set up Supabase database**
   
   Run the SQL schema in your Supabase project:
   ```bash
   # Navigate to your Supabase project dashboard
   # Go to SQL Editor and run the contents of supabase/schema.sql
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📖 Usage

### Analyzing a Game

1. **Import**: Go to the Home page and either:
   - Enter your Chess.com username to browse your games
   - Paste a PGN directly

2. **Analyze**: Click "Analyze Game" to get AI-powered insights including:
   - Overall game summary
   - Performance feedback for both players
   - Key moments and turning points
   - Personalized puzzles based on mistakes

3. **Practice**: Navigate to the Tactics Trainer to solve the generated puzzles

### Reviewing History

- Visit the **History** page to see all your analyzed games
- Click any game to view the full analysis again

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: Radix UI + shadcn/ui
- **Chess Logic**: chess.js
- **Chess Board**: react-chessboard
- **AI**: Google Gemini via Vercel AI SDK
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **State Management**: Zustand

## 📁 Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── (platform)/        # Authenticated routes
│   │   ├── home/         # Game import
│   │   ├── analysis/     # Game analysis
│   │   ├── history/      # Analysis history
│   │   └── puzzles/      # Tactics trainer
│   ├── auth/             # Authentication pages
│   └── api/              # API routes
├── components/            # React components
│   ├── chess/            # Chess board components
│   ├── analysis/         # Analysis panel
│   ├── puzzles/          # Puzzle components
│   └── ui/               # shadcn/ui components
├── lib/                   # Utilities and helpers
│   ├── store/            # Zustand store
│   ├── supabase/         # Supabase clients
│   └── types/            # TypeScript types
└── app/globals.css       # Global styles and theme
```

## 🎨 Theme

The app features a custom greenish theme with:
- Emerald/teal color palette
- Smooth transitions and animations
- Fully responsive design
- Dark mode support

## 📝 Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Chess.com API for game data
- Google Gemini for AI analysis
- Supabase for backend infrastructure
- shadcn/ui for beautiful components
