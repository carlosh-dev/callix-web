import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatDate, launchTitle } from '../launch.format';
import type { Launch } from '../launch.types';
import { StatusBadge } from './status-badge';

interface Props {
  launch: Launch | null;
  onClose: () => void;
}

export function LaunchDialog({ launch, onClose }: Props) {
  return (
    <Dialog open={launch !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl">
        {launch && (
          <>
            <DialogHeader>
              <StatusBadge status={launch.status} />
              <DialogTitle className="text-xl">
                {launchTitle(launch)}
              </DialogTitle>
              <DialogDescription>{launch.name}</DialogDescription>
            </DialogHeader>
            {launch.mission?.description && (
              <p className="text-sm leading-relaxed">
                {launch.mission.description}
              </p>
            )}
            <dl className="grid grid-cols-2 gap-4 border-t pt-4 text-sm">
              {[
                ['Data (horário local)', formatDate(launch.net)],
                ['Foguete', launch.rocket],
                ['Plataforma', launch.pad?.name],
                ['Local', launch.pad?.location],
                ['Órbita', launch.mission?.orbit],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd>{value ?? '—'}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
