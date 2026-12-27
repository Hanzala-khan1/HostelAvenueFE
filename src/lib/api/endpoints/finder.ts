import { api } from '../browser';
import type { FinderPage, FinderQuery, MapPinsPage, MapQuery, UniversityOption } from '../types';

// Browser-side public calls: "Load more" pages, map pins and the university picker.

export const finderApi = {
  search: (query: FinderQuery, signal?: AbortSignal) =>
    api.get<FinderPage>('/public/hostels/search', { query, signal, skipRefresh: true }),
  map: (query: MapQuery, signal?: AbortSignal) =>
    api.get<MapPinsPage>('/public/hostels/map', { query, signal, skipRefresh: true }),
  universities: () =>
    api.get<{ data: UniversityOption[] }>('/public/master-data/universities', {
      skipRefresh: true,
    }),
};
