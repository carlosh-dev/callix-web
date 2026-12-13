import type { Launch } from './launch.types';

const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatDate(net: string | null) {
  return net ? dateFormat.format(new Date(net)) : 'Data a definir';
}

export function launchTitle(launch: Launch) {
  return launch.mission?.name ?? launch.name;
}

export function padLabel(launch: Launch) {
  return [launch.pad?.name, launch.pad?.location].filter(Boolean).join(' · ');
}
