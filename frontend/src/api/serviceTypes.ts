import { api } from './client';
import { ServiceType } from '../types';

export const serviceTypesApi = {
  getAll: () => api.get<ServiceType[]>('/service-types'),
  create: (name: string) => api.post<ServiceType>('/service-types', { name }),
};

