import { useQuery } from "@tanstack/react-query";
import { fetchApi } from "@/lib/api";

interface SystemItem {
  connected: boolean;
  provider?: string;
  automation?: string;
  fromNumber?: string | null;
  url?: string | null;
}

interface SystemsResponse {
  email: SystemItem;
  sms: SystemItem;
  clientPortal: SystemItem;
  n8n: SystemItem;
  retell: SystemItem & { agentId?: string | null };
}

interface AutomationsResponse {
  automations?: Array<{ name?: string }>;
}

function Badge({ ok }: { ok: boolean }) {
  return (
    <span className={`hub-status-indicator ${ok ? "live" : "offline"}`}>
      <span className="hub-status-dot" />
      {ok ? "Live" : "Not set"}
    </span>
  );
}

function openSource(row: { key: string; action: string; item: SystemItem }) {
  if (row.key === "Client Portal" && row.action) {
    window.open(row.action, "_blank", "noopener,noreferrer");
    return;
  }
  if (row.key === "n8n" && row.action) {
    window.open(row.action, "_blank", "noopener,noreferrer");
    return;
  }
  window.open("/api/systems", "_blank", "noopener,noreferrer");
}

export function SystemsStatus() {
  const systemsQuery = useQuery({
    queryKey: ["systems"],
    queryFn: () => fetchApi<SystemsResponse>("/systems"),
    retry: 1,
  });
  const automationsQuery = useQuery({
    queryKey: ["automations", "systems-fallback"],
    queryFn: () => fetchApi<AutomationsResponse>("/automations"),
    retry: 1,
  });

  if (systemsQuery.isLoading && automationsQuery.isLoading) {
    return <p className="text-sm text-[color:var(--muted)]">Checking connected systems...</p>;
  }

  const systemsData = systemsQuery.data;
  const names = (automationsQuery.data?.automations || [])
    .map((a) => String(a?.name || "").toLowerCase())
    .filter(Boolean);
  const has = (word: string) => names.some((n) => n.includes(word));

  const data: SystemsResponse = systemsData || {
    email: {
      connected: has("email"),
      provider: has("email") ? "Automation Connected" : "Not set",
      automation: "send-email-notification",
    },
    sms: {
      connected: has("sms") || has("twilio"),
      provider: has("sms") || has("twilio") ? "Automation Connected" : "Not set",
      automation: "send-sms-notification",
      fromNumber: null,
    },
    clientPortal: {
      connected: true,
      provider: "Client Portal",
      url: "https://portal.brandedandflow.com",
    },
    n8n: {
      connected: has("workflow") || has("n8n"),
      provider: "Workflow Engine",
      url: "",
    },
    retell: {
      connected: has("retell"),
      provider: "Retell",
      agentId: null,
    },
  };

  if (!systemsData && names.length === 0) {
    return <p className="text-sm text-[color:var(--muted)]">Could not read system status.</p>;
  }

  const rows = [
    {
      key: "Email",
      item: data.email,
      detail: data.email.provider || "Not set",
      action: data.email.automation || "send-email-notification",
    },
    {
      key: "SMS",
      item: data.sms,
      detail: data.sms.fromNumber ? `${data.sms.provider} · ${data.sms.fromNumber}` : data.sms.provider || "Not set",
      action: data.sms.automation || "send-sms-notification",
    },
    {
      key: "Client Portal",
      item: data.clientPortal,
      detail: data.clientPortal.provider || "Client Portal",
      action: data.clientPortal.url || "https://portal.brandedandflow.com",
    },
    {
      key: "n8n",
      item: data.n8n,
      detail: data.n8n.provider || "Workflow Engine",
      action: data.n8n.url || "",
    },
    {
      key: "Retell",
      item: data.retell,
      detail: data.retell.agentId ? `Agent ${data.retell.agentId}` : "Voice Agent",
      action: "Inbound + outbound call flows",
    },
  ];

  return (
    <div>
      {rows.map((row) => (
        <div
          key={row.key}
          className="hub-system-row"
          style={{ cursor: "pointer" }}
          onClick={() => openSource(row)}
          title="Open source"
        >
          <div>
            <p className="hub-system-name">{row.key}</p>
            <p className="hub-system-detail">{row.detail}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <p style={{ fontSize: 12, color: "var(--muted)", maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.action}</p>
            <Badge ok={row.item.connected} />
          </div>
        </div>
      ))}
    </div>
  );
}
