import { Injectable } from '@nestjs/common';
import { FactoryService } from '../factory/factory.service';

export interface FactoryDashboard {
  productionCount: number;
  oee: number;
  machineOnlineCount: number;
  downtimeMinutes: number;
  criticalAlerts: number;
}

@Injectable()
export class DashboardService {
  constructor(private readonly factoryService: FactoryService) {}

  getFactorySummary(): FactoryDashboard {
    const state = this.factoryService.getState();
    return {
      productionCount: state.production,
      oee: Number(state.oee.toFixed(1)),
      machineOnlineCount: state.machines.filter((machine) => machine.status === 'ON').length,
      downtimeMinutes: state.machines.reduce((total, machine) => total + machine.downtimeMinutes, 0),
      criticalAlerts: state.alerts.filter((alert) => alert.severity === 'critical').length
    };
  }
}
