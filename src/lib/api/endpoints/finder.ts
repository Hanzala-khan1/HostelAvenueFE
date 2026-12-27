import { api } from '../browser';
import type {
  Area,
  City,
  FinderPage,
  FinderQuery,
  Landmark,
  MapPinsPage,
  MapQuery,
} from '../types';

// Browser-side public calls: "Load more" pages and dependent dropdowns.

export const finderApi = {
  search: (query: FinderQuery, signal?: AbortSignal) =>
    api.get<FinderPage>('/public/hostels/search', { query, signal, skipRefresh: true }),
  map: (query: MapQuery, signal?: AbortSignal) =>
    api.get<MapPinsPage>('/public/hostels/map', { query, signal, skipRefresh: true }),
  cities: () => api.get<{ data: City[] }>('/public/master-data/cities', { skipRefresh: true }),
  areas: (cityId: string) =>
    api.get<{ data: Area[] }>(`/public/master-data/cities/${cityId}/areas`, { skipRefresh: true }),
  universities: (cityId: string) =>
    api.get<{ data: Landmark[] }>(`/public/master-data/cities/${cityId}/universities`, {
      skipRefresh: true,
    }),
};
