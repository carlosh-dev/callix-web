import { useQuery } from '@tanstack/react-query';
import { Calendar, MapPin } from 'lucide-react';
import { LoadError } from '@/components/load-error';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate, launchTitle, padLabel } from '../launch.format';
import type { Launch } from '../launch.types';
import { launchesApi } from '../../../services/launches.api';
import { Countdown } from './countdown';
import { LaunchImage } from './launch-image';
import { LiveBadge, StatusBadge } from './status-badge';

export function NextLaunch({
  onSelect,
}: {
  onSelect: (launch: Launch) => void;
}) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['launches', 'next'],
    queryFn: launchesApi.getNext,
  });

  if (isPending) return <Skeleton className="h-96 rounded-xl" />;
  if (isError) return <LoadError onRetry={refetch} />;

  return (
    <Card className="h-full gap-0 overflow-hidden py-0 md:flex-row">
      <LaunchImage
        src={data.image}
        alt={data.name}
        className="aspect-video w-full md:aspect-auto md:w-2/5"
      />
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Próximo lançamento
          </span>
          <StatusBadge status={data.status} />
          {data.webcastLive && <LiveBadge />}
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {launchTitle(data)}
          </h1>
          <p className="text-muted-foreground">{data.name}</p>
        </div>
        {data.net && <Countdown target={data.net} />}
        <div className="space-y-1.5 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <Calendar className="size-4" aria-hidden />
            {formatDate(data.net)}
          </p>
          {data.pad && (
            <p className="flex items-center gap-2">
              <MapPin className="size-4" aria-hidden />
              {padLabel(data)}
            </p>
          )}
        </div>
        <Button className="mt-auto w-fit" onClick={() => onSelect(data)}>
          Ver detalhes
        </Button>
      </div>
    </Card>
  );
}
