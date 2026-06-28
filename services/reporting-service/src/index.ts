export interface ReportRequest {
  companyId: string;
  factoryId: string;
  type: 'daily-production' | 'monthly-energy' | 'quality-summary';
}

export function requestReport(request: ReportRequest): string {
  return `report-${request.companyId}-${request.factoryId}-${request.type}`;
}
