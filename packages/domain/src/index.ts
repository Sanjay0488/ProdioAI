export interface Company {
  id: string;
  name: string;
}

export interface Factory {
  id: string;
  companyId: string;
  name: string;
  timezone: string;
}

export interface Machine {
  id: string;
  factoryId: string;
  code: string;
  name: string;
  lineName: string;
}

export interface OeeSnapshot {
  machineId: string;
  availability: number;
  performance: number;
  quality: number;
  oee: number;
}
