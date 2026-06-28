import mqtt from 'mqtt';
import { existsSync, readFileSync } from 'node:fs';

interface DeviceTelemetry {
  factoryId: string;
  machineId: string;
  sensorId: string;
  topic: string;
  timestamp: string;
  metrics: {
    productionCount: number;
    temperatureCelsius: number;
    vibrationMmSec: number;
    currentAmp: number;
    powerKw: number;
  };
}

interface SiteHardwareMap {
  mqtt?: {
    topicPrefix?: string;
  };
  machines?: Array<{
    machineId: string;
    mqttTopic?: string;
  }>;
}

function telemetryTopic(factoryId: string, machineId: string): string {
  return `factory/${factoryId}/${machineId}/telemetry`;
}

const mqttUrl = process.env['MQTT_URL'] ?? 'mqtt://localhost:1883';
const apiUrl = process.env['API_URL'] ?? 'http://localhost:3000/api';
const siteConfig = loadSiteConfig(process.env['SITE_CONFIG_PATH']);
const topicPrefix = siteConfig?.mqtt?.topicPrefix ?? 'factory';
const configuredTopics = siteConfig?.machines?.map((machine) => machine.mqttTopic).filter((topic): topic is string => Boolean(topic)) ?? [];
const client = mqtt.connect(mqttUrl, {
  clientId: `prodio-iot-gateway-${process.pid}`,
  username: process.env['MQTT_USERNAME'],
  password: process.env['MQTT_PASSWORD'],
  clean: true
});

client.on('connect', () => {
  console.log(`IoT gateway connected to ${mqttUrl}`);
  const topics = configuredTopics.length > 0 ? configuredTopics : [`${topicPrefix}/+/+/telemetry`];
  for (const topic of topics) {
    client.subscribe(topic);
    console.log(`mqtt.subscribed ${topic}`);
  }
});

client.on('message', async (topic, payload) => {
  const telemetry = parseTelemetry(topic, payload);
  console.log('telemetry.received', telemetry);
  await forwardTelemetry(telemetry);
});

client.on('error', (error) => {
  console.error('mqtt.error', error);
});

function parseTelemetry(topic: string, payload: Buffer): DeviceTelemetry {
  const [, factoryId = 'unknown', machineId = 'unknown'] = topic.split('/');
  const parsed = JSON.parse(payload.toString()) as Partial<DeviceTelemetry>;

  return {
    factoryId,
    machineId,
    sensorId: parsed.sensorId ?? 'unknown-sensor',
    topic: telemetryTopic(factoryId, machineId),
    timestamp: parsed.timestamp ?? new Date().toISOString(),
    metrics: {
      productionCount: Number(parsed.metrics?.productionCount ?? 0),
      temperatureCelsius: Number(parsed.metrics?.temperatureCelsius ?? 0),
      vibrationMmSec: Number(parsed.metrics?.vibrationMmSec ?? 0),
      currentAmp: Number(parsed.metrics?.currentAmp ?? 0),
      powerKw: Number(parsed.metrics?.powerKw ?? 0)
    }
  };
}

function loadSiteConfig(path?: string): SiteHardwareMap | null {
  if (!path || !existsSync(path)) {
    return null;
  }

  try {
    return JSON.parse(readFileSync(path, 'utf8')) as SiteHardwareMap;
  } catch (error) {
    console.error('site.config.invalid', error);
    return null;
  }
}

async function forwardTelemetry(telemetry: DeviceTelemetry): Promise<void> {
  try {
    const response = await fetch(`${apiUrl}/factory/telemetry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        machineId: telemetry.machineId,
        metrics: {
          count: telemetry.metrics.productionCount,
          temp: telemetry.metrics.temperatureCelsius,
          vibration: telemetry.metrics.vibrationMmSec,
          current: telemetry.metrics.currentAmp
        }
      })
    });

    if (!response.ok) {
      console.error('telemetry.forward.failed', response.status);
    }
  } catch (error) {
    console.error('telemetry.forward.error', error);
  }
}
