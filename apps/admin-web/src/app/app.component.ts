import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

type MachineStatus = 'ON' | 'OFF' | 'WARNING';

interface MachineSummary {
  name: string;
  line: string;
  status: MachineStatus;
  productionCount: number;
  healthScore: number;
  oee: number;
}

interface AlertSummary {
  title: string;
  source: string;
  severity: 'critical' | 'warning' | 'info';
}

@Component({
  selector: 'prodio-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  readonly machines: MachineSummary[] = [
    { name: 'CNC-01', line: 'Line A', status: 'ON', productionCount: 4820, healthScore: 91, oee: 87 },
    { name: 'Press-02', line: 'Line A', status: 'WARNING', productionCount: 3912, healthScore: 76, oee: 81 },
    { name: 'Mixer-03', line: 'Line B', status: 'OFF', productionCount: 2150, healthScore: 63, oee: 68 },
    { name: 'Packing-04', line: 'Line C', status: 'ON', productionCount: 8084, healthScore: 94, oee: 90 }
  ];

  readonly alerts: AlertSummary[] = [
    { title: 'Press-02 vibration rising above normal range', source: 'Predictive Maintenance', severity: 'critical' },
    { title: 'Steel Coil A below reorder level', source: 'Inventory RFID', severity: 'critical' },
    { title: 'CNC-01 energy usage crossed daily threshold', source: 'Energy Meter', severity: 'warning' },
    { title: 'Wrong product rejected on Conveyor-05', source: 'Smart Conveyor', severity: 'info' }
  ];

  readonly modules = [
    'Production Monitoring',
    'Inventory Tracking',
    'Predictive Maintenance',
    'Conveyor Monitoring',
    'Energy Monitoring',
    'Quality Inspection',
    'Material Refill',
    'Reports'
  ];

  get liveProduction(): number {
    return this.machines.reduce((total, machine) => total + machine.productionCount, 0);
  }

  get averageOee(): number {
    return Math.round(this.machines.reduce((total, machine) => total + machine.oee, 0) / this.machines.length);
  }

  get activeMachines(): number {
    return this.machines.filter((machine) => machine.status === 'ON').length;
  }
}
