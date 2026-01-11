export interface ServiceType {
  id: number;
  name: string;
}

export interface Service {
  id: string;
  tariffId: string;
  serviceTypeId: number;
  serviceTypeName: string;
  parameterValue: number;
  parameterUnit: string;
}

export interface Tariff {
  id: string;
  name: string;
  services: Service[];
}

export interface CreateTariffRequest {
  name: string;
}

export interface UpdateTariffRequest {
  name: string;
}

export interface CreateServiceRequest {
  tariffId: string;
  serviceTypeId: number;
  parameterValue: number;
  parameterUnit: string;
}

export interface MoveServiceRequest {
  serviceId: string;
  targetTariffId: string;
}

export interface CreateServiceTypeRequest {
  name: string;
}

