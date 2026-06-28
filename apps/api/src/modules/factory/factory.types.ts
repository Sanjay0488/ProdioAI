export type MachineStatus = 'ON' | 'OFF' | 'WARNING';
export type AlertSeverity = 'critical' | 'warning' | 'info';

export interface MachineRuntime {
  id: string;
  name: string;
  line: string;
  status: MachineStatus;
  count: number;
  health: number;
  temp: number;
  vibration: number;
  current: number;
  oee: number;
  downtimeMinutes: number;
}

export interface InventoryRuntime {
  id: string;
  item: string;
  type: string;
  stock: number;
  min: number;
  unit: string;
}

export interface AlertRuntime {
  id: string;
  title: string;
  source: string;
  severity: AlertSeverity;
  createdAt: string;
}

export interface EnergyRuntime {
  machine: string;
  kwh: number;
}

export interface FactoryRuntimeState {
  production: number;
  oee: number;
  sorted: number;
  rejected: number;
  inspected: number;
  defects: number;
  lastUpdated: string;
  machines: MachineRuntime[];
  inventory: InventoryRuntime[];
  alerts: AlertRuntime[];
  energy: EnergyRuntime[];
}
