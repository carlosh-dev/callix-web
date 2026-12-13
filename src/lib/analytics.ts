import posthog from 'posthog-js';

const token = import.meta.env.CALLIX_POSTHOG_TOKEN;

/** Sem token (ex.: rodando local sem conta no PostHog), o app segue sem analytics. */
export const analyticsEnabled = Boolean(token);

if (token) {
  posthog.init(token, {
    api_host: import.meta.env.CALLIX_POSTHOG_HOST || 'https://us.i.posthog.com',
    defaults: '2026-08-30',
  });

  // Em dev, permite forçar variantes pelo console (ver README)
  if (import.meta.env.DEV) {
    (window as Window & { posthog?: typeof posthog }).posthog = posthog;
  }
}

export { posthog };

/** Eventos de produto. Centralizados aqui para manter os nomes consistentes. */
type AnalyticsEvents = {
  launch_details_opened: {
    launch_id: string;
    source: 'next_launch_cta' | 'latest_launch' | 'launch_list';
  };
};

export function track<E extends keyof AnalyticsEvents>(
  event: E,
  properties: AnalyticsEvents[E],
) {
  if (analyticsEnabled) posthog.capture(event, properties);
}
