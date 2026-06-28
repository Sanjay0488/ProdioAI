import { Injectable } from '@nestjs/common';

export interface AdminRuntimeState {
  company: {
    name: string;
    plan: 'starter' | 'professional' | 'enterprise';
    status: 'active' | 'trial' | 'suspended';
  };
  factories: Array<{ id: string; name: string; location: string; machines: number; status: string }>;
  users: Array<{ id: string; name: string; email: string; role: string; status: string }>;
  roles: Array<{ code: string; name: string; permissions: string[] }>;
  sensors: Array<{ id: string; machine: string; type: string; protocol: string; status: string }>;
  integrations: Array<{ name: string; type: string; status: string }>;
}

@Injectable()
export class AdminService {
  private readonly state: AdminRuntimeState = {
    company: {
      name: 'Demo Manufacturing Pvt Ltd',
      plan: 'enterprise',
      status: 'active'
    },
    factories: [
      { id: 'ahm-01', name: 'Ahmedabad Unit 01', location: 'Ahmedabad, Gujarat', machines: 36, status: 'online' },
      { id: 'raj-02', name: 'Rajkot Unit 02', location: 'Rajkot, Gujarat', machines: 18, status: 'setup' }
    ],
    users: [
      { id: 'u-001', name: 'Plant Admin', email: 'admin@prodio.ai', role: 'Company Admin', status: 'active' },
      { id: 'u-002', name: 'Shift Supervisor', email: 'supervisor@demo.com', role: 'Supervisor', status: 'active' },
      { id: 'u-003', name: 'Maintenance Lead', email: 'maintenance@demo.com', role: 'Maintenance', status: 'active' }
    ],
    roles: [
      { code: 'company_admin', name: 'Company Admin', permissions: ['all'] },
      { code: 'supervisor', name: 'Supervisor', permissions: ['dashboard', 'alerts', 'reports'] },
      { code: 'maintenance', name: 'Maintenance', permissions: ['machines', 'maintenance', 'alerts'] },
      { code: 'operator', name: 'Operator', permissions: ['dashboard', 'production'] }
    ],
    sensors: [
      { id: 's-prod-01', machine: 'CNC-01', type: 'Production Counter', protocol: 'MQTT', status: 'online' },
      { id: 's-vib-02', machine: 'Press-02', type: 'Vibration', protocol: 'Modbus TCP', status: 'warning' },
      { id: 's-cam-03', machine: 'Quality Line', type: 'Camera', protocol: 'RTSP/API', status: 'online' },
      { id: 's-energy-04', machine: 'Packing-04', type: 'Energy Meter', protocol: 'OPC UA', status: 'online' }
    ],
    integrations: [
      { name: 'MQTT Broker', type: 'IoT Communication', status: 'ready' },
      { name: 'PostgreSQL', type: 'Transactional DB', status: 'pending docker' },
      { name: 'InfluxDB', type: 'Time-series DB', status: 'pending docker' },
      { name: 'WhatsApp Alerts', type: 'Notification', status: 'not configured' },
      { name: 'AWS Deployment', type: 'Cloud', status: 'planned' }
    ]
  };

  getState(): AdminRuntimeState {
    return structuredClone(this.state);
  }
}
