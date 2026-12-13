// Espelha o LaunchDTO da callix-api (src/modules/launches/launch.mapper.ts)
export interface Launch {
  id: string;
  name: string;
  /** Data/hora prevista (ISO 8601) */
  net: string | null;
  status: { id: number; name: string; abbrev: string } | null;
  rocket: string | null;
  pad: { name: string; location: string | null } | null;
  mission: {
    name: string;
    description: string | null;
    orbit: string | null;
  } | null;
  image: string | null;
  webcastLive: boolean;
}

export interface Paginated<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
}

export interface PaginationParams {
  /** Padrão 1, mínimo 1 */
  page?: number;
  /** Padrão 10, entre 1 e 50 */
  limit?: number;
}
