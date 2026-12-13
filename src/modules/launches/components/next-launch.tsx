import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { LoadError } from '@/components/load-error';
import { track } from '@/lib/analytics';
import { useExperiment } from '@/lib/experiments';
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
        <NextLaunchCta launch={data} onSelect={onSelect} />
      </div>
    </Card>
  );
}

/**
 * Teste A/B `next-launch-cta`: o texto do CTA aumenta a abertura dos detalhes?
 * Fica num componente separado para a exposição ser registrada só quando o
 * botão aparece de fato (e não durante o loading ou em caso de erro).
 */
function NextLaunchCta({
  launch,
  onSelect,
}: {
  launch: Launch;
  onSelect: (launch: Launch) => void;
}) {
  const variant = useExperiment('next-launch-cta');

  function handleClick() {
    track('launch_details_opened', {
      launch_id: launch.id,
      source: 'next_launch_cta',
    });
    onSelect(launch);
  }

  return (
    <Button className="mt-auto w-fit" onClick={handleClick}>
      {variant === 'test' ? (
        <>
          Explorar missão
          <ArrowRight aria-hidden />
        </>
      ) : (
        'Ver detalhes'
      )}
    </Button>
  );
}
