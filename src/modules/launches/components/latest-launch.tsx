import { useQuery } from '@tanstack/react-query';
import { LoadError } from '@/components/load-error';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { track } from '@/lib/analytics';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate, launchTitle } from '../launch.format';
import type { Launch } from '../launch.types';
import { launchesApi } from '../../../services/launches.api';
import { LaunchImage } from './launch-image';
import { StatusBadge } from './status-badge';

export function LatestLaunch({
  onSelect,
}: {
  onSelect: (launch: Launch) => void;
}) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['launches', 'latest'],
    queryFn: launchesApi.getLatest,
  });

  if (isPending) return <Skeleton className="h-96 rounded-xl" />;
  if (isError) return <LoadError onRetry={refetch} />;

  return (
    <Card className="h-full gap-4 p-6">
      <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        Último lançamento
      </span>
      <LaunchImage
        src={data.image}
        alt={data.name}
        className="aspect-video w-full rounded-lg"
      />
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={data.status} />
        <span className="text-sm text-muted-foreground">
          {formatDate(data.net)}
        </span>
      </div>
      <div>
        <h2 className="text-lg font-semibold">{launchTitle(data)}</h2>
        <p className="text-sm text-muted-foreground">
          {[data.rocket, data.pad?.name].filter(Boolean).join(' · ')}
        </p>
      </div>
      <Button
        variant="outline"
        className="mt-auto"
        onClick={() => {
          track('launch_details_opened', {
            launch_id: data.id,
            source: 'latest_launch',
          });
          onSelect(data);
        }}
      >
        Ver detalhes
      </Button>
    </Card>
  );
}
