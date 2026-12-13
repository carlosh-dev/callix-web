import { Badge } from '@/components/ui/badge';
import type { Launch } from '../launch.types';

const TONES = {
  green:
    'border-green-500/30 bg-green-500/15 text-green-700 dark:text-green-400',
  amber:
    'border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-400',
  blue: 'border-blue-500/30 bg-blue-500/15 text-blue-700 dark:text-blue-400',
  red: 'border-red-500/30 bg-red-500/15 text-red-700 dark:text-red-400',
};

const TONE_BY_STATUS: Record<string, keyof typeof TONES> = {
  Go: 'green',
  Success: 'green',
  TBD: 'amber',
  TBC: 'amber',
  Hold: 'amber',
  'In Flight': 'blue',
  Failure: 'red',
  'Partial Failure': 'red',
};

export function StatusBadge({ status }: { status: Launch['status'] }) {
  if (!status) return null;
  const tone = TONES[TONE_BY_STATUS[status.abbrev] ?? 'amber'];
  return (
    <Badge variant="outline" className={tone} title={status.name}>
      {status.abbrev}
    </Badge>
  );
}

export function LiveBadge() {
  return (
    <Badge className="bg-red-600 text-white">
      <span className="size-1.5 rounded-full bg-white" />
      Ao vivo
    </Badge>
  );
}
