import { useEffect, useState } from 'react';

export function Countdown({ target }: { target: string }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const total = Math.max(0, Math.floor((Date.parse(target) - now) / 1000));
  const parts = [
    { label: 'dias', value: Math.floor(total / 86400) },
    { label: 'horas', value: Math.floor(total / 3600) % 24 },
    { label: 'min', value: Math.floor(total / 60) % 60 },
    { label: 'seg', value: total % 60 },
  ];

  return (
    <div className="grid grid-cols-4 gap-2" aria-label="Contagem regressiva">
      {parts.map((part) => (
        <div
          key={part.label}
          className="rounded-lg border bg-muted/50 px-1 py-2 text-center"
        >
          <div className="font-mono text-2xl font-semibold tabular-nums">
            {String(part.value).padStart(2, '0')}
          </div>
          <div className="text-xs text-muted-foreground">{part.label}</div>
        </div>
      ))}
    </div>
  );
}
