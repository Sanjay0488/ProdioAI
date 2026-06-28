(function () {
  const apiBaseUrl = 'http://localhost:3000/api';
  const socketUrl = 'http://localhost:3000';
  const adminState = {
    company: { name: 'Demo Manufacturing Pvt Ltd', plan: 'enterprise', status: 'active' },
    factories: [],
    users: [],
    roles: [],
    sensors: [],
    integrations: []
  };
  const platformState = {
    products: [],
    locations: [],
    workflows: [],
    workflowRuns: [],
    rules: [],
    transactions: [],
    workOrders: [],
    shipments: [],
    reports: [],
    dashboards: [],
    auditLogs: []
  };
  const state = {
    production: 18966,
    oee: 82,
    sorted: 1284,
    rejected: 18,
    inspected: 12420,
    defects: 74,
    lastUpdated: new Date().toISOString(),
    machines: [
      { id: 'cnc-01', name: 'CNC-01', line: 'Line A', status: 'ON', count: 4820, health: 91, temp: 62, vibration: 3.1, current: 18, oee: 87, downtimeMinutes: 0 },
      { id: 'press-02', name: 'Press-02', line: 'Line A', status: 'WARNING', count: 3912, health: 76, temp: 74, vibration: 4.8, current: 24, oee: 81, downtimeMinutes: 0 },
      { id: 'mixer-03', name: 'Mixer-03', line: 'Line B', status: 'OFF', count: 2150, health: 63, temp: 41, vibration: 1.4, current: 0, oee: 68, downtimeMinutes: 38 },
      { id: 'packing-04', name: 'Packing-04', line: 'Line C', status: 'ON', count: 8084, health: 94, temp: 58, vibration: 2.2, current: 14, oee: 90, downtimeMinutes: 0 },
      { id: 'conveyor-05', name: 'Conveyor-05', line: 'Line C', status: 'ON', count: 5894, health: 88, temp: 49, vibration: 2.8, current: 11, oee: 85, downtimeMinutes: 0 },
      { id: 'labeler-06', name: 'Labeler-06', line: 'Line D', status: 'ON', count: 5210, health: 82, temp: 53, vibration: 2.5, current: 9, oee: 83, downtimeMinutes: 0 }
    ],
    inventory: [
      { id: 'steel-coil-a', item: 'Steel Coil A', type: 'Raw Material', stock: 18, min: 25, unit: 'roll' },
      { id: 'plastic-granules', item: 'Plastic Granules', type: 'Raw Material', stock: 46, min: 35, unit: 'bag' },
      { id: 'label-roll-40mm', item: 'Label Roll 40mm', type: 'Packaging', stock: 12, min: 20, unit: 'roll' },
      { id: 'finished-box-sku-21', item: 'Finished Box SKU-21', type: 'Finished Goods', stock: 1280, min: 500, unit: 'box' },
      { id: 'rfid-pallet-tags', item: 'RFID Pallet Tags', type: 'Consumable', stock: 310, min: 150, unit: 'tag' }
    ],
    alerts: [
      { title: 'Press-02 vibration rising above normal range', source: 'Predictive Maintenance', severity: 'critical' },
      { title: 'Steel Coil A below reorder level', source: 'Inventory RFID', severity: 'critical' },
      { title: 'Mixer-03 downtime detected', source: 'Machine Monitoring', severity: 'critical' },
      { title: 'CNC-01 energy usage crossed threshold', source: 'Energy Meter', severity: 'warning' }
    ],
    energy: [
      { machine: 'CNC-01', kwh: 78 },
      { machine: 'Press-02', kwh: 92 },
      { machine: 'Mixer-03', kwh: 28 },
      { machine: 'Packing-04', kwh: 64 },
      { machine: 'Conv-05', kwh: 51 },
      { machine: 'Label-06', kwh: 43 }
    ]
  };

  const nf = new Intl.NumberFormat('en-IN');
  const $ = (id) => document.getElementById(id);

  function assignState(nextState) {
    Object.assign(state, nextState);
    renderAll();
  }

  async function postAction(path, body) {
    try {
      const response = await fetch(`${apiBaseUrl}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body || {})
      });
      if (response.ok) {
        assignState(await response.json());
      }
    } catch (error) {
      runLocalFallback(path);
    }
  }

  function runLocalFallback(path) {
    if (path.includes('inventory/scan')) {
      const item = state.inventory[Math.floor(Math.random() * state.inventory.length)];
      item.stock = Math.max(0, item.stock + (item.type === 'Finished Goods' ? 24 : -3));
      state.alerts.unshift({ title: `${item.item} RFID/barcode scan updated stock`, source: 'Inventory Tracking', severity: item.stock < item.min ? 'critical' : 'warning' });
    }
    if (path.includes('alerts/test')) {
      state.alerts.unshift({ title: 'Manual test alert received from mobile notification workflow', source: 'Notifications', severity: 'warning' });
    }
    state.alerts = state.alerts.slice(0, 8);
    renderAll();
  }

  function renderKpis() {
    $('kpiProduction').textContent = nf.format(Math.round(state.production));
    $('kpiOee').textContent = `${Math.round(state.oee)}%`;
    $('kpiMachines').textContent = `${state.machines.filter((machine) => machine.status === 'ON').length}/${state.machines.length}`;
    $('kpiAlerts').textContent = state.alerts.filter((alert) => alert.severity === 'critical').length;
    $('sortedCount').textContent = nf.format(state.sorted);
    $('rejectCount').textContent = nf.format(state.rejected);
    $('inspectedCount').textContent = nf.format(state.inspected);
    $('defectCount').textContent = nf.format(state.defects);
    const freshness = $('dataFreshness');
    if (freshness) {
      freshness.textContent = `Live · ${new Date(state.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
    }
  }

  function statusClass(status) {
    if (status === 'OFF') return 'off';
    if (status === 'WARNING') return 'warn';
    return '';
  }

  function renderMachines() {
    $('machineGrid').innerHTML = state.machines
      .map(
        (machine) => `<article class="machine-card">
          <header><div><h2>${machine.name}</h2><small>${machine.line} - ${nf.format(machine.count)} units</small></div><span class="status ${statusClass(machine.status)}">${machine.status}</span></header>
          <div class="sensor-row">
            <div><small>Temp</small><strong>${machine.temp} C</strong></div>
            <div><small>Vibration</small><strong>${machine.vibration} mm/s</strong></div>
            <div><small>Current</small><strong>${machine.current} A</strong></div>
          </div>
          <div class="progress"><i style="width:${machine.health}%;"></i></div>
          <small>Health ${machine.health}% - OEE ${machine.oee}%</small>
        </article>`
      )
      .join('');
  }

  function renderAlerts() {
    $('alertList').innerHTML = state.alerts
      .map((alert) => `<div class="alert ${alert.severity === 'critical' ? 'critical' : ''}"><strong>${alert.title}</strong><small>${alert.source}</small></div>`)
      .join('');
  }

  function renderProduction() {
    $('productionTable').innerHTML = `<table><thead><tr><th>Machine</th><th>Status</th><th>Count</th><th>OEE</th><th>Downtime</th></tr></thead><tbody>${state.machines
      .map((machine) => `<tr><td><strong>${machine.name}</strong></td><td><span class="status ${statusClass(machine.status)}">${machine.status}</span></td><td>${nf.format(machine.count)}</td><td>${machine.oee}%</td><td>${machine.downtimeMinutes || 0} min</td></tr>`)
      .join('')}</tbody></table>`;
  }

  function renderInventory() {
    $('inventoryTable').innerHTML = `<table><thead><tr><th>Item</th><th>Type</th><th>Stock</th><th>Minimum</th><th>Status</th></tr></thead><tbody>${state.inventory
      .map((item) => `<tr><td><strong>${item.item}</strong></td><td>${item.type}</td><td>${item.stock} ${item.unit}</td><td>${item.min} ${item.unit}</td><td><span class="status ${item.stock < item.min ? 'risk' : ''}">${item.stock < item.min ? 'Low Stock' : 'Healthy'}</span></td></tr>`)
      .join('')}</tbody></table>`;
  }

  function renderMaintenance() {
    $('maintenanceTable').innerHTML = `<table><thead><tr><th>Machine</th><th>Risk</th><th>Sensor Reading</th><th>Auto Schedule</th></tr></thead><tbody>${state.machines
      .map((machine) => {
        const risk = machine.health < 80 || machine.vibration > 4.5 || machine.status === 'OFF';
        return `<tr><td><strong>${machine.name}</strong></td><td><span class="status ${risk ? 'risk' : ''}">${risk ? 'High' : 'Low'}</span></td><td>${machine.temp} C - ${machine.vibration} mm/s - ${machine.current} A</td><td>${risk ? 'Within 24 hours' : 'Next 7 days'}</td></tr>`;
      })
      .join('')}</tbody></table>`;
  }

  function renderRefill() {
    $('refillTable').innerHTML = `<table><thead><tr><th>Material Bin</th><th>Level</th><th>Action</th><th>AGV Support</th></tr></thead><tbody>${state.inventory
      .filter((item) => item.type !== 'Finished Goods')
      .map((item) => `<tr><td><strong>${item.item}</strong></td><td>${Math.max(8, Math.round((item.stock / Math.max(item.min, 1)) * 60))}%</td><td><span class="status ${item.stock < item.min ? 'risk' : ''}">${item.stock < item.min ? 'Refill alert' : 'No action'}</span></td><td>Ready</td></tr>`)
      .join('')}</tbody></table>`;
  }

  function renderEnergy() {
    $('energyChart').innerHTML = state.energy
      .map((item) => `<div class="energy-bar ${item.kwh > 85 ? 'high' : ''}"><i style="height:${item.kwh * 3}px"></i><strong>${item.machine}</strong><small>${item.kwh} kWh</small></div>`)
      .join('');
  }

  function renderAll() {
    renderKpis();
    renderMachines();
    renderAlerts();
    renderProduction();
    renderInventory();
    renderMaintenance();
    renderRefill();
    renderEnergy();
  }

  function openView(view) {
    document.querySelectorAll('.view').forEach((item) => item.classList.remove('active'));
    document.querySelectorAll('.module-nav button').forEach((item) => item.classList.toggle('active', item.dataset.view === view));
    document.getElementById(view).classList.add('active');
    $('viewTitle').textContent = document.querySelector(`[data-view="${view}"]`)?.textContent?.trim() || 'Autonomous Manufacturing Intelligence';
  }

  async function loadInitialState() {
    try {
      const response = await fetch(`${apiBaseUrl}/factory/state`);
      if (response.ok) {
        assignState(await response.json());
      }
    } catch (error) {
      renderAll();
    }
  }

  async function loadAdminState() {
    try {
      const response = await fetch(`${apiBaseUrl}/admin/state`);
      if (response.ok) {
        Object.assign(adminState, await response.json());
        renderAdmin();
      }
    } catch (error) {
      renderAdmin();
    }
  }

  async function loadPlatformState() {
    try {
      const response = await fetch(`${apiBaseUrl}/platform/state`);
      if (response.ok) {
        Object.assign(platformState, await response.json());
        renderPlatform();
      }
    } catch (error) {
      renderPlatform();
    }
  }

  async function createPlatformTransaction(transactionType) {
    try {
      const response = await fetch(`${apiBaseUrl}/platform/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionType })
      });
      if (response.ok) {
        Object.assign(platformState, await response.json());
        renderPlatform();
      }
    } catch (error) {
      console.error(error);
    }
  }

  async function postPlatform(path, payload) {
    try {
      const response = await fetch(`${apiBaseUrl}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload: payload || {} })
      });
      if (response.ok) {
        Object.assign(platformState, await response.json());
        renderPlatform();
      }
    } catch (error) {
      console.error(error);
    }
  }

  function renderAdmin() {
    $('adminCompany').innerHTML = `<div class="admin-company-grid">
      <div><span>Company</span><strong>${adminState.company.name}</strong></div>
      <div><span>Plan</span><strong>${adminState.company.plan}</strong></div>
      <div><span>Status</span><strong>${adminState.company.status}</strong></div>
    </div>`;
    $('adminFactories').innerHTML = table(['Factory', 'Location', 'Machines', 'Status'], adminState.factories.map((item) => [item.name, item.location, item.machines, item.status]));
    $('adminUsers').innerHTML = table(['User', 'Email', 'Role', 'Status'], adminState.users.map((item) => [item.name, item.email, item.role, item.status]));
    $('adminSensors').innerHTML = table(['Sensor', 'Machine', 'Type', 'Protocol', 'Status'], adminState.sensors.map((item) => [item.id, item.machine, item.type, item.protocol, item.status]));
    $('adminIntegrations').innerHTML = table(['Name', 'Type', 'Status'], adminState.integrations.map((item) => [item.name, item.type, item.status]));
    $('adminRoles').innerHTML = table(['Code', 'Name', 'Permissions'], adminState.roles.map((item) => [item.code, item.name, item.permissions.join(', ')]));
  }

  function table(headers, rows) {
    return `<table><thead><tr>${headers.map((header) => `<th>${header}</th>`).join('')}</tr></thead><tbody>${rows
      .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`)
      .join('')}</tbody></table>`;
  }

  function renderPlatform() {
    $('platformProducts').innerHTML = table(['SKU', 'Name', 'Category', 'UOM', 'Tracking'], platformState.products.map((item) => [item.sku, item.name, item.category, item.uom, item.tracking.join(', ')]));
    $('platformLocations').innerHTML = table(['Code', 'Name', 'Type', 'Capacity'], platformState.locations.map((item) => [item.code, item.name, item.type, item.capacity]));
    $('platformWorkflows').innerHTML = table(['Workflow', 'Template', 'Steps', 'Status'], platformState.workflows.map((item) => [item.name, item.industryTemplate, item.steps.length, item.status]));
    $('platformWorkflowRuns').innerHTML = table(['Reference', 'Workflow', 'Current Step', 'Completed', 'Status', 'Blocked'], platformState.workflowRuns.map((item) => [item.referenceNo, item.workflowId, item.currentStepId, item.completedStepIds.length, item.status, item.blockedReason || '-']));
    $('platformRules').innerHTML = table(['Rule', 'Applies To', 'Condition', 'Action', 'Severity'], platformState.rules.map((item) => [item.name, item.appliesTo, item.condition, item.action, item.severity]));
    $('platformWorkOrders').innerHTML = table(['Code', 'Product', 'Planned', 'Completed', 'BOM Lines'], platformState.workOrders.map((item) => [item.code, item.productId, item.plannedQty, item.completedQty, item.bom.length]));
    $('platformShipments').innerHTML = table(['Shipment', 'Dock', 'Vehicle', 'Pallets', 'POD'], platformState.shipments.map((item) => [item.shipmentNo, item.dockLocationId, item.vehicleNo, item.pallets.length, item.proofOfDispatch || 'pending']));
    $('platformTransactions').innerHTML = table(['Type', 'Product', 'SKU', 'Location', 'Qty', 'Status'], platformState.transactions.map((item) => [item.transactionType, item.productId, item.skuId, item.locationId, item.quantity, item.status]));
    $('platformAuditLogs').innerHTML = table(['Entity', 'Action', 'Actor', 'Time'], platformState.auditLogs.map((item) => [item.entity, item.action, item.actorId || 'system', new Date(item.timestamp).toLocaleString()]));
    $('platformReports').innerHTML = table(['Report', 'Type', 'Columns', 'Filters'], platformState.reports.map((item) => [item.name, item.type, item.columns.length, item.filters.join(', ')]));
    $('platformDashboards').innerHTML = table(['Dashboard', 'Widgets', 'Status'], platformState.dashboards.map((item) => [item.name, item.widgets.length, item.status]));
  }

  function connectRealtime() {
    if (typeof window.io !== 'function') {
      return;
    }

    const socket = window.io(socketUrl, { transports: ['websocket', 'polling'] });
    socket.on('factory:update', assignState);
  }

  document.querySelectorAll('.module-nav button').forEach((button) => button.addEventListener('click', () => openView(button.dataset.view)));
  document.querySelectorAll('[data-open]').forEach((card) => card.addEventListener('click', () => openView(card.dataset.open)));
  document.querySelectorAll('[data-transaction]').forEach((button) => button.addEventListener('click', () => createPlatformTransaction(button.dataset.transaction)));
  $('startWorkflow').addEventListener('click', () => postPlatform('/platform/workflows/wf-end-to-end/start', { referenceNo: `CLIENT-${Date.now()}` }));
  $('executeWorkflowStep').addEventListener('click', () => {
    const run = platformState.workflowRuns.find((item) => item.status === 'active' || item.status === 'blocked');
    if (run) {
      postPlatform(`/platform/workflow-runs/${run.id}/execute-step`, { status: 'completed' });
    }
  });
  $('simulateScan').addEventListener('click', () => postAction('/factory/inventory/scan'));
  $('simulateAlert').addEventListener('click', () => postAction('/factory/alerts/test'));

  renderAll();
  renderAdmin();
  renderPlatform();
  void loadInitialState();
  void loadAdminState();
  void loadPlatformState();
  connectRealtime();

  const initialView = new URLSearchParams(window.location.search).get('view');
  if (initialView && document.getElementById(initialView)) {
    openView(initialView);
  }
})();
