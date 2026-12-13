import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from 'cn';
import { useState, type MouseEvent, type ReactNode } from 'react';
import { LoadError } from '@/components/load-error';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Launch } from '../launch.types';
import { launchesApi } from '../../../services/launches.api';
import { LaunchCard } from './launch-card';

const LIMIT = 8;

const fetchers = {
  upcoming: launchesApi.listUpcoming,
  past: launchesApi.listPast,
};

type Kind = keyof typeof fetchers;

export function LaunchList({
  onSelect,
}: {
  onSelect: (launch: Launch) => void;
}) {
  const [kind, setKind] = useState<Kind>('upcoming');
  const [page, setPage] = useState(1);
  const { data, isPending, isError, isPlaceholderData, refetch } = useQuery({
    queryKey: ['launches', kind, page],
    queryFn: () => fetchers[kind]({ page, limit: LIMIT }),
    // Mantém a página anterior na tela enquanto a próxima carrega
    placeholderData: keepPreviousData,
  });

  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  const first = (page - 1) * LIMIT + 1;
  const last = Math.min(page * LIMIT, total);

  function changeKind(value: string) {
    setKind(value as Kind);
    setPage(1);
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={kind} onValueChange={changeKind}>
          <TabsList>
            <TabsTrigger value="upcoming">Próximos</TabsTrigger>
            <TabsTrigger value="past">Passados</TabsTrigger>
          </TabsList>
        </Tabs>
        {total > 0 && (
          <span className="text-sm text-muted-foreground">
            Mostrando {first}–{last} de {total}
          </span>
        )}
      </div>

      {isPending ? (
        <LaunchGrid>
          {Array.from({ length: LIMIT }, (_, i) => (
            <Skeleton key={i} className="h-72 rounded-xl" />
          ))}
        </LaunchGrid>
      ) : isError ? (
        <LoadError onRetry={refetch} />
      ) : data.data.length === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <p className="font-medium">Nenhum lançamento encontrado</p>
          <p className="text-sm text-muted-foreground">
            Não há lançamentos nesta lista no momento.
          </p>
        </div>
      ) : (
        <LaunchGrid dimmed={isPlaceholderData}>
          {data.data.map((launch) => (
            <LaunchCard key={launch.id} launch={launch} onSelect={onSelect} />
          ))}
        </LaunchGrid>
      )}

      {totalPages > 1 && (
        <LaunchPagination
          page={page}
          totalPages={totalPages}
          onChange={setPage}
        />
      )}
    </section>
  );
}

function LaunchGrid({
  children,
  dimmed = false,
}: {
  children: ReactNode;
  dimmed?: boolean;
}) {
  return (
    <div
      className={cn(
        'grid gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-4',
        dimmed && 'opacity-60',
      )}
    >
      {children}
    </div>
  );
}

/** Ex.: página 5 de 10 → 1 … 4 5 6 … 10 */
function pageItems(page: number, totalPages: number) {
  const pages = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);

  return pages.flatMap((p, i): (number | 'ellipsis')[] =>
    i > 0 && p - pages[i - 1] > 1 ? ['ellipsis', p] : [p],
  );
}

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

function LaunchPagination({ page, totalPages, onChange }: PaginationProps) {
  const go = (target: number) => (event: MouseEvent) => {
    event.preventDefault();
    if (target >= 1 && target <= totalPages) onChange(target);
  };

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationLink
            href="#"
            size="default"
            aria-label="Página anterior"
            aria-disabled={page === 1}
            className={cn(
              'gap-1',
              page === 1 && 'pointer-events-none opacity-50',
            )}
            onClick={go(page - 1)}
          >
            <ChevronLeft />
            <span className="hidden sm:block">Anterior</span>
          </PaginationLink>
        </PaginationItem>

        {pageItems(page, totalPages).map((item, i) =>
          item === 'ellipsis' ? (
            <PaginationItem key={`ellipsis-${i}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <PaginationLink
                href="#"
                isActive={item === page}
                onClick={go(item)}
              >
                {item}
              </PaginationLink>
            </PaginationItem>
          ),
        )}

        <PaginationItem>
          <PaginationLink
            href="#"
            size="default"
            aria-label="Próxima página"
            aria-disabled={page === totalPages}
            className={cn(
              'gap-1',
              page === totalPages && 'pointer-events-none opacity-50',
            )}
            onClick={go(page + 1)}
          >
            <span className="hidden sm:block">Próximo</span>
            <ChevronRight />
          </PaginationLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
