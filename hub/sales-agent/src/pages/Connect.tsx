import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, MessageSquare, Phone, Linkedin, ChevronDown, ChevronUp, type LucideIcon } from 'lucide-react';
import { api } from '../lib/api';

interface ChannelStatus {
  channel: string;
  connected: boolean;
  provider?: string;
}

interface ChannelsResponse {
  channels: ChannelStatus[];
}

const CHANNEL_CONFIG: Record<
  string,
  {
    label: string;
    desc: string;
    Icon: LucideIcon;
    setupUrl: string;
    setupNotes: string;
  }
> = {
  email: {
    label: 'Email (Instantly)',
    desc: 'Cold outreach + sequences. Instantly handles warmup, throttling, and reply detection.',
    Icon: Mail,
    setupUrl: 'https://app.instantly.ai',
    setupNotes:
      'In Instantly: (1) connect a sending mailbox and let it warm up, (2) build the cold-outreach campaign with subject + body templates using {{first_name}}, {{company_name}}, {{personalizationPoint}}, {{subject}}, {{body}} as variables, (3) Settings → API → generate API key, (4) copy the campaign ID. Add INSTANTLY_API_KEY and INSTANTLY_CAMPAIGN_ID to the Render env group, then hit "Refresh" below.',
  },
  linkedin: {
    label: 'LinkedIn Outreach',
    desc: 'Connection requests + DMs drafted inside the sales pipeline using the approved LinkedIn playbook.',
    Icon: Linkedin,
    setupUrl: 'https://www.linkedin.com',
    setupNotes:
      'LinkedIn is currently set up as a guided outreach worker, not an auto-sender. Set LINKEDIN_OUTREACH_ENABLED=true in the Render env group when you are ready to run LinkedIn outreach from the same pipeline. Drafts will show in the queue and pipeline preview.',
  },
  sms: {
    label: 'SMS (Twilio via BF MCP)',
    desc: 'Hot-lead alerts and approval-ready notifications to Jen.',
    Icon: MessageSquare,
    setupUrl: 'https://www.twilio.com/console',
    setupNotes:
      'Twilio is wired into the shared BF MCP server. Outbound SMS uses the MCP tool send-sms-notification — no extra setup needed here. To send directly from this API, add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER to the Render env group.',
  },
  voice: {
    label: 'Voice (Retell AI)',
    desc: 'Outbound voice for leads that opt in to a call.',
    Icon: Phone,
    setupUrl: 'https://www.retellai.com',
    setupNotes:
      'Create a Retell AI account, generate an API key, add RETELL_API_KEY to the Render env group. Outbound calls route through the MCP tool trigger-retell-call.',
  },
};

function ChannelCard({ channel }: { channel: ChannelStatus }) {
  const [setupOpen, setSetupOpen] = useState(false);
  const config = CHANNEL_CONFIG[channel.channel];
  if (!config) return null;
  const { label, desc, Icon, setupUrl, setupNotes } = config;

  return (
    <div className="connect-card" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
        <div className="connect-card-icon">
          <Icon size={20} />
        </div>
        <div className="connect-card-info">
          <div className="connect-card-name">{label}</div>
          <div className="connect-card-desc">{desc}</div>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 'var(--space-2)',
            flexShrink: 0,
          }}
        >
          <div className="connect-card-status">
            <div className={`connect-status-dot ${channel.connected ? 'connected' : ''}`} />
            {channel.connected ? (
              <span style={{ color: '#22c55e', fontWeight: 600 }}>Connected</span>
            ) : (
              <span>Not connected</span>
            )}
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: 'var(--space-4)',
          borderTop: 'var(--border)',
          paddingTop: 'var(--space-4)',
        }}
      >
        <button
          className="queue-reasoning-toggle"
          style={{ borderRadius: 'var(--radius-sm)', background: 'none', padding: 0 }}
          onClick={() => setSetupOpen((o) => !o)}
        >
          <span
            style={{
              fontSize: 'var(--text-xs)',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--gray-400)',
            }}
          >
            Setup Instructions
          </span>
          {setupOpen ? (
            <ChevronUp size={12} color="var(--gray-400)" />
          ) : (
            <ChevronDown size={12} color="var(--gray-400)" />
          )}
        </button>
        {setupOpen && (
          <div
            style={{
              marginTop: 'var(--space-3)',
              fontSize: 'var(--text-sm)',
              color: 'var(--gray-600)',
              lineHeight: 1.6,
            }}
          >
            <p>{setupNotes}</p>
            <a
              href={setupUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-1)',
                marginTop: 'var(--space-3)',
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
                color: 'var(--black)',
                textDecoration: 'underline',
                textUnderlineOffset: 2,
              }}
            >
              Open Provider →
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Connect() {
  const [channels, setChannels] = useState<ChannelStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function loadChannels() {
    try {
      const data = await api<ChannelsResponse>('/channels');
      setChannels(data.channels ?? []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadChannels();
  }, []);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await api('/channels/check');
      await loadChannels();
    } catch {
      // ignore
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="page">
      <motion.div
        className="page-header"
        style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div>
          <h1 className="page-headline">Connect Channels</h1>
          <p className="page-subhead">Email, SMS, voice — wire up the senders.</p>
        </div>
        <button className="btn btn-outline" onClick={handleRefresh} disabled={refreshing}>
          {refreshing ? 'Checking...' : 'Refresh status'}
        </button>
      </motion.div>

      <motion.div
        style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', maxWidth: 720 }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
      >
        {loading
          ? [1, 2, 3].map((i) => (
              <div key={i} className="card">
                <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'center' }}>
                  <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 'var(--radius-md)', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div className="skeleton" style={{ height: 14, width: '30%', marginBottom: 8 }} />
                    <div className="skeleton" style={{ height: 10, width: '60%' }} />
                  </div>
                </div>
              </div>
            ))
          : channels.map((c) => <ChannelCard key={c.channel} channel={c} />)}
      </motion.div>
    </div>
  );
}
