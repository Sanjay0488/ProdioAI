import { Module } from '@nestjs/common';
import { FactoryModule } from '../factory/factory.module';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [FactoryModule],
  controllers: [DashboardController],
  providers: [DashboardService]
})
export class DashboardModule {}
