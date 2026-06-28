import { Injectable } from '@nestjs/common';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import {
  AlertRuntime,
  EnergyRuntime,
  FactoryRuntimeState,
  InventoryRuntime,
  MachineRuntime,
  MachineStatus
} from './factory.types';

@Injectable()
export class FactoryService {
  private readonly stateFile = join(process.cwd(), 'runtime-data', 'factory-state.json');

  private state: FactoryRuntimeState = this.loadState() ?? {
    production: 18966,
    oee: 82,
    sorted: 1284,
    rejected: 18,
    inspected: 12420,
    defects: 74,
    lastUpdated: new Date().toISOString(),
    machines: [
      { id: 'cnc-01', name: 'CNC-01', line: 'Line A', status: 'ON', count: 4820, health: 91, temp: 62, vibration: 3.1, current: 18, oee: 87, downtimeMinutes: 0 },
      { id: 'press-02', name: 'Press-02', line: 'Line A', status: 'WARNING', count: 3912, health: 76, temp: 74, vibration: 4.8, current: 24, oee: 81, downtimeMinutes: 0 },
      { id: 'mixer-03', name: 'Mixer-03', line: 'Line B', status: 'OFF', count: 2150, health: 63, temp: 41, vibration: 1.4, current: 0, oee: 68, downtimeMinutes: 38 },
      { id: 'packing-04', name: 'Packing-04', line: 'Line C', status: 'ON', count: 8084, health: 94, temp: 58, vibration: 2.2, current: 14, oee: 90, downtimeMinutes: 0 },
      { id: 'conveyor-05', name: 'Conveyor-05', line: 'Line C', status: 'ON', count: 5894, health: 88, temp: 49, vibration: 2.8, current: 11, oee: 85, downtimeMinutes: 0 },
      { id: 'labeler-06', name: 'Labeler-06', line: 'Line D', status: 'ON', count: 5210, health: 82, temp: 53, vibration: 2.5, current: 9, oee: 83, downtimeMinutes: 0 }
    ],
    inventory: [
      { id: 'steel-coil-a', item: 'Steel Coil A', type: 'Raw Material', stock: 18, min: 25, unit: 'roll' },
      { id: 'plastic-granules', item: 'Plastic Granules', type: 'Raw Material', stock: 46, min: 35, unit: 'bag' },
      { id: 'label-roll-40mm', item: 'Label Roll 40mm', type: 'Packaging', stock: 12, min: 20, unit: 'roll' },
      { id: 'finished-box-sku-21', item: 'Finished Box SKU-21', type: 'Finished Goods', stock: 1280, min: 500, unit: 'box' },
      { id: 'rfid-pallet-tags', item: 'RFID Pallet Tags', type: 'Consumable', stock: 310, min: 150, unit: 'tag' }
    ],
    alerts: [
      this.createAlert('Press-02 vibration rising above normal range', 'Predictive Maintenance', 'critical'),
      this.createAlert('Steel Coil A below reorder level', 'Inventory RFID', 'critical'),
      this.createAlert('Mixer-03 downtime detected', 'Machine Monitoring', 'critical'),
      this.createAlert('CNC-01 energy usage crossed threshold', 'Energy Meter', 'warning')
    ],
    energy: [
      { machine: 'CNC-01', kwh: 78 },
      { machine: 'Press-02', kwh: 92 },
      { machine: 'Mixer-03', kwh: 28 },
      { machine: 'Packing-04', kwh: 64 },
      { machine: 'Conv-05', kwh: 51 },
      { machine: 'Label-06', kwh: 43 }
    ]
  };

  getState(): FactoryRuntimeState {
    return structuredClone(this.state);
  }

  tick(): FactoryRuntimeState {
    this.state.production += this.randomInt(5, 23);
    this.state.sorted += this.randomInt(2, 12);
    this.state.inspected += this.randomInt(4, 16);

    this.state.machines = this.state.machines.map((machine) => {
      if (machine.status === 'OFF') {
        return { ...machine, downtimeMinutes: machine.downtimeMinutes + 1 };
      }

      const vibration = Number(Math.max(1, machine.vibration + (Math.random() - 0.48) * 0.18).toFixed(1));
      const temp = Math.max(36, Math.min(84, machine.temp + this.randomInt(-1, 2)));
      const health = Math.max(48, Math.min(98, machine.health + this.randomInt(-1, 2)));
      const status: MachineStatus = health < 78 || vibration > 4.6 ? 'WARNING' : 'ON';

      return {
        ...machine,
        status,
        count: machine.count + this.randomInt(1, 8),
        temp,
        vibration,
        current: Math.max(7, machine.current + this.randomInt(-1, 2)),
        health,
        oee: Math.max(64, Math.min(94, machine.oee + this.randomInt(-1, 2)))
      };
    });

    this.state.energy = this.state.energy.map((item) => ({
      ...item,
      kwh: Math.max(20, Math.min(98, item.kwh + this.randomInt(-3, 5)))
    }));

    this.state.oee = Math.max(78, Math.min(91, this.state.oee + (Math.random() - 0.5) * 0.5));
    this.state.lastUpdated = new Date().toISOString();
    this.persistState();
    return this.getState();
  }

  scanInventory(itemId?: string): FactoryRuntimeState {
    const index = itemId
      ? this.state.inventory.findIndex((item) => item.id === itemId)
      : this.randomInt(0, this.state.inventory.length);
    const target = this.state.inventory[Math.max(0, index)];
    const delta = target.type === 'Finished Goods' ? 24 : -3;

    target.stock = Math.max(0, target.stock + delta);
    this.unshiftAlert(
      `${target.item} RFID/barcode scan updated stock`,
      'Inventory Tracking',
      target.stock < target.min ? 'critical' : 'warning'
    );
    this.state.lastUpdated = new Date().toISOString();
    this.persistState();
    return this.getState();
  }

  createTestAlert(): FactoryRuntimeState {
    this.unshiftAlert('Manual test alert received from mobile notification workflow', 'Notifications', 'warning');
    this.state.lastUpdated = new Date().toISOString();
    this.persistState();
    return this.getState();
  }

  updateMachineTelemetry(machineId: string, metrics: Partial<MachineRuntime>): FactoryRuntimeState {
    const machine = this.state.machines.find((item) => item.id === machineId || item.name === machineId);
    if (!machine) {
      this.unshiftAlert(`Unknown machine telemetry received: ${machineId}`, 'IoT Gateway', 'warning');
      this.persistState();
      return this.getState();
    }

    Object.assign(machine, metrics);
    if (machine.vibration > 4.6 || machine.temp > 76 || machine.health < 78) {
      machine.status = 'WARNING';
      this.unshiftAlert(`${machine.name} predictive risk threshold crossed`, 'Predictive Maintenance', 'critical');
    }

    this.state.lastUpdated = new Date().toISOString();
    this.persistState();
    return this.getState();
  }

  inspectQuality(): FactoryRuntimeState {
    this.state.inspected += 1;
    const hasDefect = Math.random() > 0.82;
    if (hasDefect) {
      this.state.defects += 1;
      this.state.rejected += 1;
      this.unshiftAlert('AI vision rejected defective item on quality line', 'Quality Inspection', 'critical');
    }

    this.state.lastUpdated = new Date().toISOString();
    this.persistState();
    return this.getState();
  }

  resetDemoData(): FactoryRuntimeState {
    if (existsSync(this.stateFile)) {
      unlinkSync(this.stateFile);
    }
    this.state = this.createInitialState();
    this.persistState();
    return this.getState();
  }

  private unshiftAlert(title: string, source: string, severity: AlertRuntime['severity']): void {
    this.state.alerts.unshift(this.createAlert(title, source, severity));
    this.state.alerts = this.state.alerts.slice(0, 8);
  }

  private createAlert(title: string, source: string, severity: AlertRuntime['severity']): AlertRuntime {
    return {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title,
      source,
      severity,
      createdAt: new Date().toISOString()
    };
  }

  private randomInt(min: number, maxExclusive: number): number {
    return Math.floor(Math.random() * (maxExclusive - min)) + min;
  }

  private createInitialState(): FactoryRuntimeState {
    return {
      production: 18966,
      oee: 82,
      sorted: 1284,
      rejected: 18,
      inspected: 12420,
      defects: 74,
      lastUpdated: new Date().toISOString(),
      machines: [
        { id: 'cnc-01', name: 'CNC-01', line: 'Line A', status: 'ON', count: 4820, health: 91, temp: 62, vibration: 3.1, current: 18, oee: 87, downtimeMinutes: 0 },
        { id: 'press-02', name: 'Press-02', line: 'Line A', status: 'WARNING', count: 3912, health: 76, temp: 74, vibration: 4.8, current: 24, oee: 81, downtimeMinutes: 0 },
        { id: 'mixer-03', name: 'Mixer-03', line: 'Line B', status: 'OFF', count: 2150, health: 63, temp: 41, vibration: 1.4, current: 0, oee: 68, downtimeMinutes: 38 },
        { id: 'packing-04', name: 'Packing-04', line: 'Line C', status: 'ON', count: 8084, health: 94, temp: 58, vibration: 2.2, current: 14, oee: 90, downtimeMinutes: 0 },
        { id: 'conveyor-05', name: 'Conveyor-05', line: 'Line C', status: 'ON', count: 5894, health: 88, temp: 49, vibration: 2.8, current: 11, oee: 85, downtimeMinutes: 0 },
        { id: 'labeler-06', name: 'Labeler-06', line: 'Line D', status: 'ON', count: 5210, health: 82, temp: 53, vibration: 2.5, current: 9, oee: 83, downtimeMinutes: 0 }
      ],
      inventory: [
        { id: 'steel-coil-a', item: 'Steel Coil A', type: 'Raw Material', stock: 18, min: 25, unit: 'roll' },
        { id: 'plastic-granules', item: 'Plastic Granules', type: 'Raw Material', stock: 46, min: 35, unit: 'bag' },
        { id: 'label-roll-40mm', item: 'Label Roll 40mm', type: 'Packaging', stock: 12, min: 20, unit: 'roll' },
        { id: 'finished-box-sku-21', item: 'Finished Box SKU-21', type: 'Finished Goods', stock: 1280, min: 500, unit: 'box' },
        { id: 'rfid-pallet-tags', item: 'RFID Pallet Tags', type: 'Consumable', stock: 310, min: 150, unit: 'tag' }
      ],
      alerts: [
        this.createAlert('Press-02 vibration rising above normal range', 'Predictive Maintenance', 'critical'),
        this.createAlert('Steel Coil A below reorder level', 'Inventory RFID', 'critical'),
        this.createAlert('Mixer-03 downtime detected', 'Machine Monitoring', 'critical'),
        this.createAlert('CNC-01 energy usage crossed threshold', 'Energy Meter', 'warning')
      ],
      energy: [
        { machine: 'CNC-01', kwh: 78 },
        { machine: 'Press-02', kwh: 92 },
        { machine: 'Mixer-03', kwh: 28 },
        { machine: 'Packing-04', kwh: 64 },
        { machine: 'Conv-05', kwh: 51 },
        { machine: 'Label-06', kwh: 43 }
      ]
    };
  }

  private loadState(): FactoryRuntimeState | null {
    if (!existsSync(this.stateFile)) {
      return null;
    }

    try {
      const raw = readFileSync(this.stateFile, 'utf8').trim();
      if (!raw) {
        return null;
      }
      return JSON.parse(raw) as FactoryRuntimeState;
    } catch {
      return null;
    }
  }

  private persistState(): void {
    mkdirSync(dirname(this.stateFile), { recursive: true });
    writeFileSync(this.stateFile, JSON.stringify(this.state, null, 2), 'utf8');
  }
}
