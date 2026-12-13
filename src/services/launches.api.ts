import { api } from './api';
import type { Launch, Paginated, PaginationParams } from '../modules/launches/launch.types';

export const launchesApi = {
  /** GET /launches/next — próximo lançamento da SpaceX */
  getNext: async () => (await api.get<Launch>('/launches/next')).data,

  /** GET /launches/latest — último lançamento realizado */
  getLatest: async () => (await api.get<Launch>('/launches/latest')).data,

  /** GET /launches/upcoming — lançamentos futuros (paginado) */
  listUpcoming: async (params?: PaginationParams) =>
    (await api.get<Paginated<Launch>>('/launches/upcoming', { params })).data,

  /** GET /launches/past — lançamentos passados (paginado) */
  listPast: async (params?: PaginationParams) =>
    (await api.get<Paginated<Launch>>('/launches/past', { params })).data,
};
