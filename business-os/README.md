# Business OS Agents

This folder contains the three internal company agents:

- `finance/`
- `marketing/`
- `sales/`

Run all agents:

```bash
npm run agents:business-os
```

Each agent writes a status file to:

- `hub/outputs/company/{agent}/status.json`

The aggregate run writes to:

- `hub/outputs/company/business-os/status.json`
