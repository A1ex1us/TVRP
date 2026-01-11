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

