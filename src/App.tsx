import { Rocket } from 'lucide-react';
import { useState } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { LatestLaunch } from '@/modules/launches/components/latest-launch';
import { LaunchDialog } from '@/modules/launches/components/launch-dialog';
import { LaunchList } from '@/modules/launches/components/launch-list';
import { NextLaunch } from '@/modules/launches/components/next-launch';
import type { Launch } from '@/modules/launches/launch.types';

function App() {
  const [selected, setSelected] = useState<Launch | null>(null);

  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Rocket className="size-4" aria-hidden />
            </div>
            <span className="font-semibold">Callix</span>
            <span className="hidden text-muted-foreground sm:inline">
              / Lançamentos SpaceX
            </span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <NextLaunch onSelect={setSelected} />
          </div>
          <LatestLaunch onSelect={setSelected} />
        </div>
        <LaunchList onSelect={setSelected} />
      </main>

      <LaunchDialog launch={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

export default App;
