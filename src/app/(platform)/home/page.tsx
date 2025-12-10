import { GameImport } from '@/components/game-import';
import { AuthGuard } from '@/components/auth-guard';

export default function Home() {
  return (
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6">
        <div className="max-w-7xl mx-auto">
          <GameImport />
        </div>
      </main>
  );
}
