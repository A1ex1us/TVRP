import { api } from './client';
import { Tariff } from '../types';

export const tariffsApi = {
  getAll: () => api.get<Tariff[]>('/tariffs'),
  create: (name: string) => api.post<Tariff>('/tariffs', { name }),
  update: (id: string, name: string) => api.put<Tariff>(`/tariffs/${id}`, { name }),
  delete: (id: string) => api.delete(`/tariffs/${id}`),
};

