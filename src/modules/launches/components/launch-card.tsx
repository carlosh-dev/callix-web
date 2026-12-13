import { Card } from '@/components/ui/card';
import { track } from '@/lib/analytics';
import { formatDate, launchTitle } from '../launch.format';
import type { Launch } from '../launch.types';
import { LaunchImage } from './launch-image';
import { StatusBadge } from './status-badge';

interface Props {
  launch: Launch;
  onSelect: (launch: Launch) => void;
}

export function LaunchCard({ launch, onSelect }: Props) {
  return (
    <Card className="relative gap-0 overflow-hidden py-0 transition-colors hover:border-foreground/20">
      <LaunchImage
        src={launch.image}
        alt={launch.name}
        className="aspect-video w-full"
      />
      <div className="flex flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <StatusBadge status={launch.status} />
          <span className="text-xs text-muted-foreground">
            {formatDate(launch.net)}
          </span>
        </div>
        <h3 className="leading-snug font-semibold">
          {/* O ::after estica o botão sobre o card inteiro */}
          <button
            type="button"
            onClick={() => {
              track('launch_details_opened', {
                launch_id: launch.id,
                source: 'launch_list',
              });
              onSelect(launch);
            }}
            className="text-left outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
          >
            {launchTitle(launch)}
          </button>
        </h3>
        <p className="text-sm text-muted-foreground">
          {[launch.rocket, launch.pad?.name].filter(Boolean).join(' · ')}
        </p>
      </div>
    </Card>
  );
}
