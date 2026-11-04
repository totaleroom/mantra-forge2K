/**
 * InstaBox Mockup Generator
 * Produces interactive 50%-70% mockups with realistic domain dummy seeds
 * for the mandatory first-boot InstaBox Cloud Sandbox.
 */

export function generateInstaBoxMockupHtml({
  projectName = 'Live Agentic Project',
  archetype = 'Enterprise Project Tracker & CPM Timeline',
  prompt = '',
  completionPercent = 65,
}) {
  const isCpm = archetype.toLowerCase().includes('cpm') || archetype.toLowerCase().includes('project') || prompt.toLowerCase().includes('gantt');
  const isEcom = archetype.toLowerCase().includes('commerce') || prompt.toLowerCase().includes('shop') || prompt.toLowerCase().includes('checkout');
  const isTelemetry = archetype.toLowerCase().includes('telemetry') || archetype.toLowerCase().includes('webhook') || prompt.toLowerCase().includes('payload');
  const isAi = archetype.toLowerCase().includes('agent') || archetype.toLowerCase().includes('ai') || prompt.toLowerCase().includes('rag');

  let domainContent = '';

  if (isCpm) {
    domainContent = `
      <div class="header">
        <div>
          <h2>⚡ ${projectName} — Critical Path Schedule</h2>
          <p class="subtitle">WBS Hierarchy • Forward/Backward CPM Pass • Float Slack Erosion</p>
        </div>
        <div class="actions">
          <button class="btn btn-primary" onclick="addTask()">+ Add WBS Task</button>
          <button class="btn" onclick="toggleCritical()">Highlight Critical Path</button>
        </div>
      </div>

      <div class="stats-grid">
        <div class="card">
          <div class="label">Total Tasks</div>
          <div class="val" id="taskCount">8 Active</div>
        </div>
        <div class="card">
          <div class="label">Critical Path Tasks</div>
          <div class="val critical">4 In Path</div>
        </div>
        <div class="card">
          <div class="label">Project Duration</div>
          <div class="val">26 Working Days</div>
        </div>
        <div class="card">
          <div class="label">P85 Delivery Confidence</div>
          <div class="val success">92.4%</div>
        </div>
      </div>

      <div class="card" style="margin-top: 16px;">
        <table id="cpmTable">
          <thead>
            <tr>
              <th>WBS</th>
              <th>Task Description</th>
              <th>Duration</th>
              <th>Predecessors</th>
              <th>ES / EF</th>
              <th>LS / LF</th>
              <th>Total Float</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr class="critical-row">
              <td><strong>1.1</strong></td>
              <td>Requirements & Architectural Spec</td>
              <td>4d</td>
              <td>-</td>
              <td>D0 / D4</td>
              <td>D0 / D4</td>
              <td><span class="badge badge-critical">0d (Critical)</span></td>
              <td><span class="badge badge-success">Completed</span></td>
            </tr>
            <tr class="critical-row">
              <td><strong>1.2</strong></td>
              <td>Database Schema & Prisma Migration</td>
              <td>5d</td>
              <td>1.1 (FS)</td>
              <td>D4 / D9</td>
              <td>D4 / D9</td>
              <td><span class="badge badge-critical">0d (Critical)</span></td>
              <td><span class="badge badge-warn">In Progress</span></td>
            </tr>
            <tr>
              <td><strong>1.3</strong></td>
              <td>Figma Design System & Token Sync</td>
              <td>3d</td>
              <td>1.1 (FS+1)</td>
              <td>D5 / D8</td>
              <td>D8 / D11</td>
              <td><span class="badge">3d Slack</span></td>
              <td><span class="badge badge-success">Completed</span></td>
            </tr>
            <tr class="critical-row">
              <td><strong>2.1</strong></td>
              <td>API Engine & Authentication Setup</td>
              <td>6d</td>
              <td>1.2 (FS)</td>
              <td>D9 / D15</td>
              <td>D9 / D15</td>
              <td><span class="badge badge-critical">0d (Critical)</span></td>
              <td><span class="badge">Planned</span></td>
            </tr>
            <tr>
              <td><strong>2.2</strong></td>
              <td>Notification Webhook Worker</td>
              <td>4d</td>
              <td>1.2 (SS+2)</td>
              <td>D6 / D10</td>
              <td>D11 / D15</td>
              <td><span class="badge">5d Slack</span></td>
              <td><span class="badge">Planned</span></td>
            </tr>
            <tr class="critical-row">
              <td><strong>3.1</strong></td>
              <td>InstaBox Deployment & UAT Verification</td>
              <td>5d</td>
              <td>2.1 (FS)</td>
              <td>D15 / D20</td>
              <td>D15 / D20</td>
              <td><span class="badge badge-critical">0d (Critical)</span></td>
              <td><span class="badge">Planned</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  } else if (isEcom) {
    domainContent = `
      <div class="header">
        <div>
          <h2>🛍️ ${projectName} — Storefront & Inventory</h2>
          <p class="subtitle">Optimistic Cart • Atomic Stock Reservation • Webhook Checkout</p>
        </div>
        <div class="actions">
          <button class="btn btn-primary" onclick="alert('Proceeding to checkout with atomic stock lock!')">Checkout Cart (2 Items)</button>
        </div>
      </div>

      <div class="stats-grid">
        <div class="card"><div class="label">Catalog SKU</div><div class="val">48 Items</div></div>
        <div class="card"><div class="label">Reserved Stock</div><div class="val warn">12 Units</div></div>
        <div class="card"><div class="label">Today GMV</div><div class="val success">$2,450.00</div></div>
        <div class="card"><div class="label">Payment Gateway</div><div class="val">Stripe Active</div></div>
      </div>

      <div class="products-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 14px; margin-top: 16px;">
        <div class="card product-card">
          <div style="height: 90px; background: #232734; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 30px;">👟</div>
          <h4 style="margin: 8px 0 4px 0; font-size: 13px;">AeroStride Performance Sneaker</h4>
          <p style="color: #FF5500; font-weight: bold; margin: 0;">$145.00</p>
          <button class="btn btn-primary" style="margin-top: 8px; width: 100%; font-size: 11px;" onclick="addToCart('AeroStride')">Add to Cart</button>
        </div>
        <div class="card product-card">
          <div style="height: 90px; background: #232734; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 30px;">⌚</div>
          <h4 style="margin: 8px 0 4px 0; font-size: 13px;">ChronoTech Sapphire Watch</h4>
          <p style="color: #FF5500; font-weight: bold; margin: 0;">$320.00</p>
          <button class="btn btn-primary" style="margin-top: 8px; width: 100%; font-size: 11px;" onclick="addToCart('ChronoTech')">Add to Cart</button>
        </div>
      </div>
    `;
  } else if (isTelemetry) {
    domainContent = `
      <div class="header">
        <div>
          <h2>📡 ${projectName} — Telemetry Ingestion Hub</h2>
          <p class="subtitle">HMAC Verification • Idempotency Dedup • DLQ Dead Letter Queue</p>
        </div>
        <div class="actions">
          <button class="btn btn-primary" onclick="injectMockEvent()">+ Simulate Inbound Webhook</button>
        </div>
      </div>

      <div class="stats-grid">
        <div class="card"><div class="label">Total Ingested</div><div class="val">1,248 Events</div></div>
        <div class="card"><div class="label">Avg Ingestion Latency</div><div class="val success">8.4ms</div></div>
        <div class="card"><div class="label">Dedup Cache Hits</div><div class="val">99.8%</div></div>
        <div class="card"><div class="label">DLQ Failures</div><div class="val">0 Events</div></div>
      </div>

      <div class="card" style="margin-top: 16px;">
        <table id="eventTable">
          <thead>
            <tr><th>Timestamp</th><th>Event Topic</th><th>Signature</th><th>Idempotency Key</th><th>Status</th></tr>
          </thead>
          <tbody>
            <tr><td>2s ago</td><td>invoice.payment_succeeded</td><td>hmac_sha256_valid</td><td>idem_8941fba</td><td><span class="badge badge-success">200 Ingested</span></td></tr>
            <tr><td>14s ago</td><td>customer.subscription_updated</td><td>hmac_sha256_valid</td><td>idem_7109ecc</td><td><span class="badge badge-success">200 Ingested</span></td></tr>
            <tr><td>42s ago</td><td>order.fulfillment_created</td><td>hmac_sha256_valid</td><td>idem_3920aa1</td><td><span class="badge badge-success">200 Ingested</span></td></tr>
          </tbody>
        </table>
      </div>
    `;
  } else {
    // Default Fullstack SaaS
    domainContent = `
      <div class="header">
        <div>
          <h2>🚀 ${projectName} — Application Dashboard</h2>
          <p class="subtitle">Role-Based Access • Relational Data Models • Production Ready</p>
        </div>
        <div class="actions">
          <button class="btn btn-primary" onclick="alert('Create modal opened!')">+ New Record</button>
        </div>
      </div>

      <div class="stats-grid">
        <div class="card"><div class="label">Active Workspaces</div><div class="val">12 Teams</div></div>
        <div class="card"><div class="label">API Response Time</div><div class="val success">14ms</div></div>
        <div class="card"><div class="label">Database Sync</div><div class="val">WAL Healthy</div></div>
        <div class="card"><div class="label">InstaBox Status</div><div class="val success">${completionPercent}% Seeded</div></div>
      </div>

      <div class="card" style="margin-top: 16px;">
        <h3>Recent Entity Activity</h3>
        <table style="margin-top: 8px;">
          <thead>
            <tr><th>ID</th><th>Entity Name</th><th>Owner</th><th>Tier</th><th>Status</th></tr>
          </thead>
          <tbody>
            <tr><td>#101</td><td>Alpha Enterprise Project</td><td>admin@mantra.com</td><td>Team</td><td><span class="badge badge-success">Active</span></td></tr>
            <tr><td>#102</td><td>Fintech Ledger Core</td><td>dev@acme.corp</td><td>Team</td><td><span class="badge badge-success">Active</span></td></tr>
            <tr><td>#103</td><td>Autonomous Agent Sandbox</td><td>user@example.com</td><td>Free</td><td><span class="badge badge-warn">Staging</span></td></tr>
          </tbody>
        </table>
      </div>
    `;
  }

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${projectName} — InstaBox Sandbox</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: #0F1117;
      color: #E6E8EE;
      padding: 16px;
      font-size: 13px;
      line-height: 1.5;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 12px;
      border-bottom: 1px solid #272A34;
      margin-bottom: 16px;
    }
    h2 { font-size: 16px; font-weight: 700; color: #FFFFFF; }
    .subtitle { font-size: 11px; color: #9AA0B2; margin-top: 2px; }
    .actions { display: flex; gap: 8px; }
    .btn {
      background: #232734;
      color: #E6E8EE;
      border: 1px solid #363B4E;
      padding: 6px 12px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn:hover { background: #2E3344; }
    .btn-primary {
      background: #FF5500;
      color: #FFFFFF;
      border-color: #FF5500;
    }
    .btn-primary:hover { background: #FF6A1A; }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
      gap: 10px;
    }
    .card {
      background: #161922;
      border: 1px solid #272A34;
      border-radius: 12px;
      padding: 14px;
    }
    .label { font-size: 11px; color: #8F96A9; text-transform: uppercase; letter-spacing: 0.5px; }
    .val { font-size: 18px; font-weight: 700; color: #FFFFFF; margin-top: 4px; }
    .val.critical { color: #FF5500; }
    .val.success { color: #10B981; }
    .val.warn { color: #F59E0B; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; text-align: left; }
    th { padding: 8px 10px; border-bottom: 1px solid #272A34; color: #8F96A9; font-weight: 600; font-size: 11px; }
    td { padding: 8px 10px; border-bottom: 1px solid #1E222D; }
    tr.critical-row { background: rgba(255, 85, 0, 0.04); }
    tr.critical-row td { border-bottom: 1px solid rgba(255, 85, 0, 0.2); }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 6px;
      font-size: 10px;
      font-weight: 600;
      background: #232734;
      color: #A5ABC0;
    }
    .badge-critical { background: rgba(255, 85, 0, 0.15); color: #FF5500; border: 1px solid rgba(255, 85, 0, 0.3); }
    .badge-success { background: rgba(16, 185, 129, 0.15); color: #10B981; border: 1px solid rgba(16, 185, 129, 0.3); }
    .badge-warn { background: rgba(245, 158, 11, 0.15); color: #F59E0B; border: 1px solid rgba(245, 158, 11, 0.3); }
  </style>
</head>
<body>
  ${domainContent}

  <script>
    function addTask() {
      const desc = prompt("Enter WBS Task Title:");
      if (!desc) return;
      const table = document.getElementById("cpmTable")?.getElementsByTagName('tbody')[0];
      if (!table) return;
      const newRow = table.insertRow();
      newRow.innerHTML = "<td><strong>4.1</strong></td><td>" + desc + "</td><td>3d</td><td>3.1 (FS)</td><td>D20 / D23</td><td>D20 / D23</td><td><span class='badge badge-critical'>0d (Critical)</span></td><td><span class='badge badge-warn'>New</span></td>";
      const countEl = document.getElementById("taskCount");
      if (countEl) countEl.innerText = "9 Active";
    }

    function toggleCritical() {
      const rows = document.querySelectorAll(".critical-row");
      rows.forEach(r => {
        r.style.outline = r.style.outline ? "" : "2px solid #FF5500";
      });
    }

    function addToCart(item) {
      alert("Added " + item + " to cart! Atomic inventory lock active for 15 minutes.");
    }

    function injectMockEvent() {
      const table = document.getElementById("eventTable")?.getElementsByTagName('tbody')[0];
      if (!table) return;
      const newRow = table.insertRow(0);
      newRow.innerHTML = "<td>Just now</td><td>charge.dispute_created</td><td>hmac_sha256_valid</td><td>idem_" + Math.random().toString(36).slice(2, 9) + "</td><td><span class='badge badge-success'>200 Ingested</span></td>";
    }
  </script>
</body>
</html>
  `;
}
