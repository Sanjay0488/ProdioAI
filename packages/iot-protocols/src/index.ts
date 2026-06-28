export interface DeviceTelemetry {
  factoryId: string;
  machineId: string;
  sensorId: string;
  topic: string;
  timestamp: string;
  metrics: {
    productionCount: number;
    temperatureCelsius: number;
    vibrationMmSec: number;
    currentAmp: number;
    powerKw: number;
  };
}

export interface IndustrialProtocolAdapter {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  readTelemetry(): Promise<DeviceTelemetry[]>;
}

export function telemetryTopic(factoryId: string, machineId: string): string {
  return `factory/${factoryId}/${machineId}/telemetry`;
}
