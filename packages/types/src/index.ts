export type MachineStatus = 'ON' | 'OFF' | 'MAINTENANCE' | 'FAULT';

export interface FactoryId {
  readonly value: string;
}

export interface MachineTelemetry {
  factoryId: string;
  machineId: string;
  sensorId: string;
  timestamp: string;
  productionCount: number;
  temperatureCelsius: number;
  vibrationMmSec: number;
  currentAmp: number;
  powerKw: number;
}

export interface AlertEvent {
  id: string;
  companyId: string;
  factoryId: string;
  severity: 'info' | 'warning' | 'critical';
  title: string;
  source: string;
  createdAt: string;
  acknowledgedAt?: string;
}
