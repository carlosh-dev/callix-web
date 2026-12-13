import { cn } from 'cn';
import { Rocket } from 'lucide-react';

interface Props {
  src: string | null;
  alt: string;
  className?: string;
}

export function LaunchImage({ src, alt, className }: Props) {
  if (!src) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-muted text-muted-foreground',
          className,
        )}
      >
        <Rocket className="size-8" aria-hidden />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={cn('bg-muted object-cover', className)}
    />
  );
}
