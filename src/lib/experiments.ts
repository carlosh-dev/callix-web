import { useFeatureFlagVariantKey } from '@posthog/react';

/** Experimentos ativos: chave da feature flag no PostHog → variantes possíveis. */
const experiments = {
  'next-launch-cta': ['control', 'test'],
} as const;

type ExperimentKey = keyof typeof experiments;
type Variant<K extends ExperimentKey> = (typeof experiments)[K][number];

export function useExperiment<K extends ExperimentKey>(key: K): Variant<K> {
  const variant = useFeatureFlagVariantKey(key);
  const variants: readonly string[] = experiments[key];

  return typeof variant === 'string' && variants.includes(variant)
    ? (variant as Variant<K>)
    : 'control';
}
