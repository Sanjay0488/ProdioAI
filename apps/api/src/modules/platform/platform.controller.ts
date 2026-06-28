import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { IsEnum, IsObject, IsOptional, IsString } from 'class-validator';
import { PlatformService } from './platform.service';
import {
  DashboardDefinition,
  LocationMaster,
  PlatformState,
  ProductMaster,
  ReportDefinition,
  RuleDefinition,
  TransactionType,
  WorkflowDefinition
} from './platform.types';

class CreateTransactionDto {
  @IsEnum([
    'raw_material_inward',
    'gate_entry',
    'grn',
    'quality_check',
    'putaway',
    'storage',
    'picking',
    'production',
    'machine_allocation',
    'work_order_execution',
    'material_consumption',
    'wip_tracking',
    'finished_goods_counting',
    'packing',
    'labeling',
    'palletization',
    'warehouse_movement',
    'dispatch_planning',
    'shipment',
    'truck_loading',
    'proof_of_dispatch'
  ])
  transactionType!: TransactionType;

  @IsOptional()
  @IsObject()
  payload?: Record<string, unknown>;
}

class CreateProductDto {
  @IsString()
  name!: string;

  @IsString()
  sku!: string;
}

class GenericConfigDto {
  @IsOptional()
  @IsObject()
  payload?: Record<string, unknown>;
}

@Controller('platform')
export class PlatformController {
  constructor(private readonly platformService: PlatformService) {}

  @Get('state')
  getState(): PlatformState {
    return this.platformService.getState();
  }

  @Post('transactions')
  createTransaction(@Body() dto: CreateTransactionDto): PlatformState {
    return this.platformService.createTransaction({
      transactionType: dto.transactionType,
      ...(dto.payload ?? {})
    });
  }

  @Post('products')
  createProduct(@Body() dto: CreateProductDto): PlatformState {
    return this.platformService.addProduct(dto as Partial<ProductMaster>);
  }

  @Post('locations')
  createLocation(@Body() dto: GenericConfigDto): PlatformState {
    return this.platformService.createLocation((dto.payload ?? {}) as Partial<LocationMaster>);
  }

  @Post('rules')
  createRule(@Body() dto: GenericConfigDto): PlatformState {
    return this.platformService.createRule((dto.payload ?? {}) as Partial<RuleDefinition>);
  }

  @Post('workflows')
  createWorkflow(@Body() dto: GenericConfigDto): PlatformState {
    return this.platformService.createWorkflow((dto.payload ?? {}) as Partial<WorkflowDefinition>);
  }

  @Post('workflows/:workflowId/activate')
  activateWorkflow(@Param('workflowId') workflowId: string): PlatformState {
    return this.platformService.activateWorkflow(workflowId);
  }

  @Post('workflows/:workflowId/start')
  startWorkflow(@Param('workflowId') workflowId: string, @Body() dto: GenericConfigDto): PlatformState {
    const payload = dto.payload ?? {};
    return this.platformService.startWorkflow(workflowId, String(payload['referenceNo'] ?? ''));
  }

  @Post('workflow-runs/:runId/execute-step')
  executeWorkflowStep(@Param('runId') runId: string, @Body() dto: GenericConfigDto): PlatformState {
    return this.platformService.executeWorkflowStep(runId, dto.payload ?? {});
  }

  @Post('reports')
  createReport(@Body() dto: GenericConfigDto): PlatformState {
    return this.platformService.createReport((dto.payload ?? {}) as Partial<ReportDefinition>);
  }

  @Post('dashboards')
  createDashboard(@Body() dto: GenericConfigDto): PlatformState {
    return this.platformService.createDashboard((dto.payload ?? {}) as Partial<DashboardDefinition>);
  }

  @Post('reset')
  reset(): PlatformState {
    return this.platformService.reset();
  }
}
