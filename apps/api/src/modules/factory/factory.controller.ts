import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { IsObject, IsOptional, IsString } from 'class-validator';
import { FactoryService } from './factory.service';
import { FactoryRuntimeState, MachineRuntime } from './factory.types';

class ScanInventoryDto {
  @IsOptional()
  @IsString()
  itemId?: string;
}

class TelemetryDto {
  @IsString()
  machineId!: string;

  @IsObject()
  metrics!: Partial<MachineRuntime>;
}

@Controller('factory')
export class FactoryController {
  constructor(private readonly factoryService: FactoryService) {}

  @Get('state')
  getState(): FactoryRuntimeState {
    return this.factoryService.getState();
  }

  @Post('inventory/scan')
  scanInventory(@Body() dto: ScanInventoryDto): FactoryRuntimeState {
    return this.factoryService.scanInventory(dto.itemId);
  }

  @Post('alerts/test')
  createTestAlert(): FactoryRuntimeState {
    return this.factoryService.createTestAlert();
  }

  @Post('telemetry')
  ingestTelemetry(@Body() dto: TelemetryDto): FactoryRuntimeState {
    return this.factoryService.updateMachineTelemetry(dto.machineId, dto.metrics);
  }

  @Post('quality/inspect')
  inspectQuality(): FactoryRuntimeState {
    return this.factoryService.inspectQuality();
  }

  @Post('reset-demo-data')
  resetDemoData(): FactoryRuntimeState {
    return this.factoryService.resetDemoData();
  }

  @Post('machines/:machineId/telemetry')
  updateMachine(@Param('machineId') machineId: string, @Body() metrics: Partial<MachineRuntime>): FactoryRuntimeState {
    return this.factoryService.updateMachineTelemetry(machineId, metrics);
  }
}
