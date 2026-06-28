import { Controller, Get } from '@nestjs/common';
import { DashboardService, FactoryDashboard } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('factory-summary')
  getFactorySummary(): FactoryDashboard {
    return this.dashboardService.getFactorySummary();
  }
}
