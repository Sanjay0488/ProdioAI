import { Injectable } from '@nestjs/common';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import {
  AuditLog,
  DashboardDefinition,
  GenericTransaction,
  LocationMaster,
  PlatformState,
  ProductMaster,
  ReportDefinition,
  RuleDefinition,
  TransactionType,
  WorkflowDefinition,
  WorkflowRun
} from './platform.types';

@Injectable()
export class PlatformService {
  private readonly stateFile = join(process.cwd(), 'runtime-data', 'platform-state.json');
  private state: PlatformState = this.normalizeState(this.loadState() ?? this.createInitialState());

  getState(): PlatformState {
    return structuredClone(this.state);
  }

  createTransaction(input: Partial<GenericTransaction> & { transactionType: TransactionType }): PlatformState {
    const now = new Date().toISOString();
    const transaction: GenericTransaction = {
      id: `txn-${Date.now()}`,
      tenantId: input.tenantId ?? this.state.tenantId,
      companyId: input.companyId ?? this.state.companyId,
      status: input.status ?? 'active',
      createdAt: now,
      updatedAt: now,
      transactionType: input.transactionType,
      plantId: input.plantId ?? 'plant-ahm-01',
      warehouseId: input.warehouseId ?? 'wh-main',
      productId: input.productId ?? 'prod-fg-01',
      skuId: input.skuId ?? 'SKU-FG-001',
      batchLotId: input.batchLotId ?? `LOT-${new Date().toISOString().slice(0, 10)}`,
      serialNumber: input.serialNumber,
      locationId: input.locationId ?? 'bin-a-01-01',
      machineId: input.machineId,
      sensorId: input.sensorId,
      conveyorId: input.conveyorId,
      workOrderId: input.workOrderId,
      operatorId: input.operatorId,
      deviceId: input.deviceId,
      quantity: input.quantity ?? 1,
      timestamp: input.timestamp ?? now,
      auditLogId: `audit-${Date.now()}`
    };

    this.state.transactions.unshift(transaction);
    this.state.transactions = this.state.transactions.slice(0, 100);
    this.evaluateRules(transaction);
    this.addAudit('GenericTransaction', transaction.id, `created:${transaction.transactionType}`, {
      quantity: transaction.quantity,
      locationId: transaction.locationId
    });
    this.persistState();
    return this.getState();
  }

  createLocation(input: Partial<LocationMaster>): PlatformState {
    const now = new Date().toISOString();
    const location: LocationMaster = {
      id: input.id ?? `loc-${Date.now()}`,
      tenantId: input.tenantId ?? this.state.tenantId,
      companyId: input.companyId ?? this.state.companyId,
      status: input.status ?? 'active',
      createdAt: now,
      updatedAt: now,
      plantId: input.plantId ?? 'plant-ahm-01',
      warehouseId: input.warehouseId ?? 'wh-main',
      parentLocationId: input.parentLocationId,
      code: input.code ?? `LOC-${Date.now()}`,
      name: input.name ?? 'New Location',
      type: input.type ?? 'bin',
      capacity: input.capacity ?? 100
    };
    this.state.locations.unshift(location);
    this.addAudit('LocationMaster', location.id, 'created', { code: location.code, type: location.type });
    this.persistState();
    return this.getState();
  }

  createRule(input: Partial<RuleDefinition>): PlatformState {
    const now = new Date().toISOString();
    const rule: RuleDefinition = {
      id: input.id ?? `rule-${Date.now()}`,
      tenantId: input.tenantId ?? this.state.tenantId,
      companyId: input.companyId ?? this.state.companyId,
      status: input.status ?? 'active',
      createdAt: now,
      updatedAt: now,
      name: input.name ?? 'New Rule',
      appliesTo: input.appliesTo ?? 'all',
      condition: input.condition ?? 'always',
      action: input.action ?? 'create_alert',
      severity: input.severity ?? 'warning'
    };
    this.state.rules.unshift(rule);
    this.addAudit('RuleDefinition', rule.id, 'created', { appliesTo: rule.appliesTo });
    this.persistState();
    return this.getState();
  }

  createWorkflow(input: Partial<WorkflowDefinition>): PlatformState {
    const now = new Date().toISOString();
    const workflow: WorkflowDefinition = {
      id: input.id ?? `wf-${Date.now()}`,
      tenantId: input.tenantId ?? this.state.tenantId,
      companyId: input.companyId ?? this.state.companyId,
      status: input.status ?? 'draft',
      createdAt: now,
      updatedAt: now,
      name: input.name ?? 'New Workflow',
      industryTemplate: input.industryTemplate ?? 'custom',
      steps: input.steps ?? []
    };
    this.state.workflows.unshift(workflow);
    this.addAudit('WorkflowDefinition', workflow.id, 'created', { steps: workflow.steps.length });
    this.persistState();
    return this.getState();
  }

  addProduct(input: Partial<ProductMaster>): PlatformState {
    const now = new Date().toISOString();
    const product: ProductMaster = {
      id: input.id ?? `prod-${Date.now()}`,
      tenantId: input.tenantId ?? this.state.tenantId,
      companyId: input.companyId ?? this.state.companyId,
      status: input.status ?? 'active',
      createdAt: now,
      updatedAt: now,
      sku: input.sku ?? `SKU-${Date.now()}`,
      name: input.name ?? 'New Product',
      category: input.category ?? 'Generic',
      uom: input.uom ?? 'pcs',
      tracking: input.tracking ?? ['barcode', 'batch'],
      isRawMaterial: input.isRawMaterial ?? false,
      isFinishedGood: input.isFinishedGood ?? true
    };
    this.state.products.unshift(product);
    this.addAudit('ProductMaster', product.id, 'created', { sku: product.sku });
    this.persistState();
    return this.getState();
  }

  activateWorkflow(workflowId: string): PlatformState {
    this.state.workflows = this.state.workflows.map((workflow) => ({
      ...workflow,
      status: workflow.id === workflowId ? 'active' : workflow.status,
      updatedAt: new Date().toISOString()
    }));
    this.addAudit('WorkflowDefinition', workflowId, 'activated', {});
    this.persistState();
    return this.getState();
  }

  startWorkflow(workflowId: string, referenceNo?: string): PlatformState {
    const workflow = this.state.workflows.find((item) => item.id === workflowId);
    if (!workflow || workflow.steps.length === 0) {
      this.addAudit('WorkflowRun', workflowId, 'start_failed', { reason: 'workflow_not_found_or_empty' });
      this.persistState();
      return this.getState();
    }

    const now = new Date().toISOString();
    const run: WorkflowRun = {
      id: `run-${Date.now()}`,
      tenantId: this.state.tenantId,
      companyId: this.state.companyId,
      status: 'active',
      createdAt: now,
      updatedAt: now,
      workflowId,
      referenceNo: referenceNo ?? `REF-${Date.now()}`,
      currentStepId: workflow.steps[0].id,
      completedStepIds: []
    };

    this.state.workflowRuns.unshift(run);
    this.addAudit('WorkflowRun', run.id, 'started', { workflowId, currentStepId: run.currentStepId });
    this.persistState();
    return this.getState();
  }

  executeWorkflowStep(runId: string, payload: Partial<GenericTransaction> = {}): PlatformState {
    const run = this.state.workflowRuns.find((item) => item.id === runId);
    if (!run) {
      this.addAudit('WorkflowRun', runId, 'execute_failed', { reason: 'run_not_found' });
      this.persistState();
      return this.getState();
    }

    const workflow = this.state.workflows.find((item) => item.id === run.workflowId);
    const step = workflow?.steps.find((item) => item.id === run.currentStepId);
    if (!workflow || !step) {
      run.status = 'blocked';
      run.blockedReason = 'workflow_step_not_found';
      this.persistState();
      return this.getState();
    }

    if (step.approvalRequired && payload.status !== 'completed') {
      run.status = 'blocked';
      run.blockedReason = `${step.name} requires approval`;
      this.addAudit('WorkflowRun', run.id, 'blocked', { reason: run.blockedReason });
      this.persistState();
      return this.getState();
    }

    this.createTransaction({
      ...payload,
      transactionType: step.transactionType,
      status: 'completed',
      workOrderId: payload.workOrderId ?? run.referenceNo
    });

    run.completedStepIds.push(step.id);
    const currentIndex = workflow.steps.findIndex((item) => item.id === step.id);
    const nextStep = workflow.steps[currentIndex + 1];
    run.currentStepId = nextStep?.id ?? step.id;
    run.status = nextStep ? 'active' : 'completed';
    run.blockedReason = undefined;
    run.updatedAt = new Date().toISOString();
    this.addAudit('WorkflowRun', run.id, `step_completed:${step.id}`, { nextStepId: nextStep?.id ?? 'done' });
    this.persistState();
    return this.getState();
  }

  createReport(input: Partial<ReportDefinition>): PlatformState {
    const now = new Date().toISOString();
    const report: ReportDefinition = {
      id: input.id ?? `report-${Date.now()}`,
      tenantId: input.tenantId ?? this.state.tenantId,
      companyId: input.companyId ?? this.state.companyId,
      status: input.status ?? 'active',
      createdAt: now,
      updatedAt: now,
      name: input.name ?? 'Custom Report',
      type: input.type ?? 'custom',
      columns: input.columns ?? ['timestamp', 'transactionType', 'skuId', 'quantity', 'status'],
      filters: input.filters ?? ['plantId', 'warehouseId', 'dateRange']
    };
    this.state.reports.unshift(report);
    this.addAudit('ReportDefinition', report.id, 'created', { type: report.type });
    this.persistState();
    return this.getState();
  }

  createDashboard(input: Partial<DashboardDefinition>): PlatformState {
    const now = new Date().toISOString();
    const dashboard: DashboardDefinition = {
      id: input.id ?? `dashboard-${Date.now()}`,
      tenantId: input.tenantId ?? this.state.tenantId,
      companyId: input.companyId ?? this.state.companyId,
      status: input.status ?? 'active',
      createdAt: now,
      updatedAt: now,
      name: input.name ?? 'Operations Dashboard',
      widgets: input.widgets ?? [
        { id: 'w-production', type: 'kpi', title: 'Production', source: 'transactions.production' },
        { id: 'w-inventory', type: 'table', title: 'Inventory', source: 'inventory.current' }
      ]
    };
    this.state.dashboards.unshift(dashboard);
    this.addAudit('DashboardDefinition', dashboard.id, 'created', { widgets: dashboard.widgets.length });
    this.persistState();
    return this.getState();
  }

  reset(): PlatformState {
    this.state = this.createInitialState();
    this.persistState();
    return this.getState();
  }

  private addAudit(entity: string, entityId: string, action: string, metadata: AuditLog['metadata']): void {
    this.state.auditLogs.unshift({
      id: `audit-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      tenantId: this.state.tenantId,
      companyId: this.state.companyId,
      actorId: 'system',
      entity,
      entityId,
      action,
      timestamp: new Date().toISOString(),
      metadata
    });
    this.state.auditLogs = this.state.auditLogs.slice(0, 200);
  }

  private evaluateRules(transaction: GenericTransaction): void {
    const matchingRules = this.state.rules.filter(
      (rule) => rule.status === 'active' && (rule.appliesTo === 'all' || rule.appliesTo === transaction.transactionType)
    );

    for (const rule of matchingRules) {
      const shouldTrigger =
        rule.condition === 'always' ||
        (rule.condition.includes('inspectionResult') && transaction.transactionType === 'quality_check') ||
        (rule.condition.includes('temperature') && transaction.transactionType === 'warehouse_movement');

      if (shouldTrigger) {
        this.addAudit('RuleDefinition', rule.id, `triggered:${rule.action}`, {
          transactionId: transaction.id,
          severity: rule.severity
        });
      }
    }
  }

  private loadState(): PlatformState | null {
    if (!existsSync(this.stateFile)) {
      return null;
    }
    try {
      const raw = readFileSync(this.stateFile, 'utf8').trim();
      return raw ? (JSON.parse(raw) as PlatformState) : null;
    } catch {
      return null;
    }
  }

  private persistState(): void {
    mkdirSync(dirname(this.stateFile), { recursive: true });
    writeFileSync(this.stateFile, JSON.stringify(this.state, null, 2), 'utf8');
  }

  private normalizeState(state: PlatformState): PlatformState {
    const defaults = this.createInitialState();
    return {
      ...defaults,
      ...state,
      products: state.products ?? defaults.products,
      locations: state.locations ?? defaults.locations,
      workflows: state.workflows ?? defaults.workflows,
      workflowRuns: state.workflowRuns ?? [],
      rules: state.rules ?? defaults.rules,
      transactions: state.transactions ?? [],
      workOrders: state.workOrders ?? defaults.workOrders,
      shipments: state.shipments ?? defaults.shipments,
      reports: state.reports ?? defaults.reports,
      dashboards: state.dashboards ?? defaults.dashboards,
      auditLogs: state.auditLogs ?? []
    };
  }

  private createInitialState(): PlatformState {
    const now = new Date().toISOString();
    const base = {
      tenantId: 'tenant-demo',
      companyId: 'company-demo',
      status: 'active' as const,
      createdAt: now,
      updatedAt: now
    };

    const workflows: WorkflowDefinition[] = [
      {
        ...base,
        id: 'wf-end-to-end',
        name: 'Raw Material to Dispatch',
        industryTemplate: 'generic',
        steps: [
          { id: 'gate-entry', name: 'Gate Entry', transactionType: 'gate_entry', required: true, approvalRequired: false, automation: ['qr', 'rfid'] },
          { id: 'grn', name: 'GRN', transactionType: 'grn', required: true, approvalRequired: false, automation: ['barcode', 'weight_scale'] },
          { id: 'quality', name: 'Quality Check', transactionType: 'quality_check', required: true, approvalRequired: true, automation: ['camera_ai'] },
          { id: 'putaway', name: 'Putaway', transactionType: 'putaway', required: true, approvalRequired: false, automation: ['barcode', 'rfid'] },
          { id: 'production', name: 'Production / Processing', transactionType: 'production', required: true, approvalRequired: false, automation: ['iot', 'plc_scada'] },
          { id: 'packing', name: 'Packing', transactionType: 'packing', required: true, approvalRequired: false, automation: ['barcode'] },
          { id: 'loading', name: 'Truck Loading', transactionType: 'truck_loading', required: true, approvalRequired: false, automation: ['rfid', 'gps'] },
          { id: 'pod', name: 'Proof of Dispatch', transactionType: 'proof_of_dispatch', required: true, approvalRequired: false, automation: ['gps', 'qr'] }
        ]
      }
    ];

    return {
      tenantId: 'tenant-demo',
      companyId: 'company-demo',
      products: [
        { ...base, id: 'prod-rm-01', sku: 'RM-STEEL-001', name: 'Raw Material A', category: 'Raw Material', uom: 'kg', tracking: ['barcode', 'batch'], isRawMaterial: true, isFinishedGood: false },
        { ...base, id: 'prod-fg-01', sku: 'FG-PACK-001', name: 'Finished Good A', category: 'Finished Goods', uom: 'box', tracking: ['qr', 'rfid', 'batch'], isRawMaterial: false, isFinishedGood: true }
      ],
      locations: [
        { ...base, id: 'plant-ahm-01', plantId: 'plant-ahm-01', warehouseId: 'wh-main', code: 'PLANT-AHM-01', name: 'Ahmedabad Plant', type: 'plant', capacity: 100000 },
        { ...base, id: 'wh-main', plantId: 'plant-ahm-01', warehouseId: 'wh-main', parentLocationId: 'plant-ahm-01', code: 'WH-MAIN', name: 'Main Warehouse', type: 'warehouse', capacity: 50000 },
        { ...base, id: 'zone-a', plantId: 'plant-ahm-01', warehouseId: 'wh-main', parentLocationId: 'wh-main', code: 'ZONE-A', name: 'Raw Material Zone', type: 'zone', capacity: 20000 },
        { ...base, id: 'rack-a-01', plantId: 'plant-ahm-01', warehouseId: 'wh-main', parentLocationId: 'zone-a', code: 'RACK-A-01', name: 'Rack A-01', type: 'rack', capacity: 5000 },
        { ...base, id: 'bin-a-01-01', plantId: 'plant-ahm-01', warehouseId: 'wh-main', parentLocationId: 'rack-a-01', code: 'BIN-A-01-01', name: 'Bin A-01-01', type: 'bin', capacity: 500 }
      ],
      workflows,
      workflowRuns: [],
      rules: [
        { ...base, id: 'rule-low-stock', name: 'Low Stock Alert', appliesTo: 'all', condition: 'stock < reorderLevel', action: 'create_alert', severity: 'critical' },
        { ...base, id: 'rule-quality-hold', name: 'Quality Hold', appliesTo: 'quality_check', condition: 'inspectionResult = reject', action: 'block_dispatch', severity: 'critical' },
        { ...base, id: 'rule-cold-chain', name: 'Cold Chain Temperature', appliesTo: 'warehouse_movement', condition: 'temperature > configuredMax', action: 'notify_supervisor', severity: 'warning' }
      ],
      transactions: [],
      workOrders: [
        {
          ...base,
          id: 'wo-001',
          code: 'WO-2026-001',
          productId: 'prod-fg-01',
          plannedQty: 10000,
          completedQty: 4820,
          bom: [{ productId: 'prod-rm-01', quantity: 2.5, uom: 'kg' }]
        }
      ],
      shipments: [
        { ...base, id: 'ship-001', shipmentNo: 'SHP-2026-001', dockLocationId: 'wh-main', vehicleNo: 'GJ-01-AB-1234', gpsDeviceId: 'gps-001', pallets: ['PAL-001', 'PAL-002'] }
      ],
      reports: [
        { ...base, id: 'report-ops', name: 'Operations Summary', type: 'custom', columns: ['transactionType', 'skuId', 'quantity', 'status'], filters: ['plantId', 'warehouseId', 'dateRange'] },
        { ...base, id: 'report-dispatch', name: 'Dispatch & Loading', type: 'dispatch', columns: ['shipmentNo', 'vehicleNo', 'pallets', 'proofOfDispatch'], filters: ['dockLocationId', 'dateRange'] }
      ],
      dashboards: [
        {
          ...base,
          id: 'dashboard-factory',
          name: 'Factory Command Center',
          widgets: [
            { id: 'kpi-production', type: 'kpi', title: 'Production Count', source: 'factory.production' },
            { id: 'kpi-oee', type: 'kpi', title: 'OEE', source: 'factory.oee' },
            { id: 'alerts', type: 'list', title: 'Alerts', source: 'alerts.open' }
          ]
        }
      ],
      auditLogs: []
    };
  }
}
