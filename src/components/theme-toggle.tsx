import { Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains('dark'),
  );

  function toggle() {
    document.documentElement.classList.toggle('dark', !dark);
    setDark(!dark);
  }

  return (
    <Button
      variant="outline"
      size="icon"
      aria-label="Alternar tema"
      onClick={toggle}
    >
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}
