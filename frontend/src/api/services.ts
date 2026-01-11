import { api } from './client';
import { Service } from '../types';

export const servicesApi = {
  create: (tariffId: string, serviceTypeId: number, parameterValue: number, parameterUnit: string) =>
    api.post<Service>('/services', {
      tariffId,
      serviceTypeId,
      parameterValue,
      parameterUnit,
    }),
  delete: (id: string) => api.delete(`/services/${id}`),
  move: (serviceId: string, targetTariffId: string) =>
    api.post<Service>('/services/move', { serviceId, targetTariffId }),
};

