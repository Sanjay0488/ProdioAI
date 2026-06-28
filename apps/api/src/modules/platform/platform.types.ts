export type PlatformStatus = 'draft' | 'active' | 'blocked' | 'completed' | 'cancelled';
export type IdentifierType = 'barcode' | 'qr' | 'rfid' | 'serial' | 'batch' | 'lot';
export type LocationType = 'plant' | 'warehouse' | 'zone' | 'rack' | 'bin' | 'dock';
export type TransactionType =
  | 'raw_material_inward'
  | 'gate_entry'
  | 'grn'
  | 'quality_check'
  | 'putaway'
  | 'storage'
  | 'picking'
  | 'production'
  | 'machine_allocation'
  | 'work_order_execution'
  | 'material_consumption'
  | 'wip_tracking'
  | 'finished_goods_counting'
  | 'packing'
  | 'labeling'
  | 'palletization'
  | 'warehouse_movement'
  | 'dispatch_planning'
  | 'shipment'
  | 'truck_loading'
  | 'proof_of_dispatch';

export interface ConfigurableEntity {
  id: string;
  tenantId: string;
  companyId: string;
  status: PlatformStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProductMaster extends ConfigurableEntity {
  sku: string;
  name: string;
  category: string;
  uom: string;
  tracking: IdentifierType[];
  isRawMaterial: boolean;
  isFinishedGood: boolean;
}

export interface LocationMaster extends ConfigurableEntity {
  plantId: string;
  warehouseId: string;
  parentLocationId?: string;
  code: string;
  name: string;
  type: LocationType;
  capacity: number;
}

export interface WorkflowStep {
  id: string;
  name: string;
  transactionType: TransactionType;
  required: boolean;
  approvalRequired: boolean;
  automation: Array<'iot' | 'barcode' | 'qr' | 'rfid' | 'camera_ai' | 'weight_scale' | 'plc_scada' | 'gps'>;
}

export interface WorkflowDefinition extends ConfigurableEntity {
  name: string;
  industryTemplate: string;
  steps: WorkflowStep[];
}

export interface WorkflowRun extends ConfigurableEntity {
  workflowId: string;
  referenceNo: string;
  currentStepId: string;
  completedStepIds: string[];
  blockedReason?: string;
}

export interface RuleDefinition extends ConfigurableEntity {
  name: string;
  appliesTo: TransactionType | 'all';
  condition: string;
  action: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface GenericTransaction extends ConfigurableEntity {
  transactionType: TransactionType;
  plantId: string;
  warehouseId: string;
  productId: string;
  skuId: string;
  batchLotId: string;
  serialNumber?: string;
  locationId: string;
  machineId?: string;
  sensorId?: string;
  conveyorId?: string;
  workOrderId?: string;
  operatorId?: string;
  deviceId?: string;
  quantity: number;
  timestamp: string;
  auditLogId: string;
}

export interface WorkOrder extends ConfigurableEntity {
  code: string;
  productId: string;
  plannedQty: number;
  completedQty: number;
  bom: Array<{ productId: string; quantity: number; uom: string }>;
}

export interface Shipment extends ConfigurableEntity {
  shipmentNo: string;
  dockLocationId: string;
  vehicleNo: string;
  gpsDeviceId?: string;
  pallets: string[];
  proofOfDispatch?: string;
}

export interface ReportDefinition extends ConfigurableEntity {
  name: string;
  type: 'production' | 'inventory' | 'quality' | 'dispatch' | 'energy' | 'custom';
  columns: string[];
  filters: string[];
}

export interface DashboardDefinition extends ConfigurableEntity {
  name: string;
  widgets: Array<{ id: string; type: string; title: string; source: string }>;
}

export interface AuditLog {
  id: string;
  tenantId: string;
  companyId: string;
  actorId?: string;
  entity: string;
  entityId: string;
  action: string;
  timestamp: string;
  metadata: Record<string, string | number | boolean>;
}

export interface PlatformState {
  tenantId: string;
  companyId: string;
  products: ProductMaster[];
  locations: LocationMaster[];
  workflows: WorkflowDefinition[];
  workflowRuns: WorkflowRun[];
  rules: RuleDefinition[];
  transactions: GenericTransaction[];
  workOrders: WorkOrder[];
  shipments: Shipment[];
  reports: ReportDefinition[];
  dashboards: DashboardDefinition[];
  auditLogs: AuditLog[];
}
