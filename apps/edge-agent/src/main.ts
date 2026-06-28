function telemetryTopic(factoryId: string, machineId: string): string {
  return `factory/${factoryId}/${machineId}/telemetry`;
}

const factoryId = process.env['FACTORY_ID'] ?? 'demo-factory';
const machineId = process.env['MACHINE_ID'] ?? 'demo-machine';

console.log('Prodio AI edge agent started');
console.log(`Publish telemetry to ${telemetryTopic(factoryId, machineId)}`);
