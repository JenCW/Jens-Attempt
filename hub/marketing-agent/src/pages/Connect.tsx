import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Linkedin, Twitter, Instagram, Facebook, ChevronDown, ChevronUp, type LucideIcon } from 'lucide-react';
import { api } from '../lib/api';

interface AccountStatus {
  platform: string;
  connected: boolean;
  username?: string;
  connectedAt?: string;
}

interface AccountsResponse {
  accounts: AccountStatus[];
}

const PLATFORM_CONFIG: Record<
  string,
  {
    label: string;
    desc: string;
    Icon: LucideIcon;
    setupUrl: string;
    setupNotes: string;
  }
> = {
  linkedin: {
    label: 'LinkedIn',
    desc: 'Professional thought leadership — highest-value platform for Jennifer.',
    Icon: Linkedin,
    setupUrl: 'https://developer.linkedin.com',
    setupNotes:
      'Create a LinkedIn app at developer.linkedin.com. Request the "Share on LinkedIn" and "Sign In with LinkedIn" products. You\'ll need your Client ID and Client Secret.',
  },
  twitter: {
    label: 'Twitter / X',
    desc: 'Real-time commentary and industry takes.',
    Icon: Twitter,
    setupUrl: 'https://developer.twitter.com',
    setupNotes:
      'Apply for Twitter developer access at developer.twitter.com. Create a project and app. Enable OAuth 2.0 and set your redirect URI to match your API server.',
  },
  instagram: {
    label: 'Instagram',
    desc: 'Visual storytelling — project showcases and behind-the-scenes.',
    Icon: Instagram,
    setupUrl: 'https://developers.facebook.com',
    setupNotes:
      'Instagram uses the Facebook Graph API. Create a Meta app at developers.facebook.com, add the Instagram Graph API product. You\'ll need a Business or Creator account connected to a Facebook Page.',
  },
  facebook: {
    label: 'Facebook',
    desc: 'Community engagement and targeted reach.',
    Icon: Facebook,
    setupUrl: 'https://developers.facebook.com',
    setupNotes:
      'Create a Meta app at developers.facebook.com. Add the Pages API product. You\'ll need a Facebook Page for branded+flow and a System User token with pages_manage_posts permission.',
  },
};

function AccountCard({ account }: { account: AccountStatus }) {
  const [setupOpen, setSetupOpen] = useState(false);
  const config = PLATFORM_CONFIG[account.platform];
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
            <div className={`connect-status-dot ${account.connected ? 'connected' : ''}`} />
            {account.connected ? (
              <span style={{ color: '#22c55e', fontWeight: 600 }}>Connected</span>
            ) : (
              <span>Not connected</span>
            )}
          </div>
          {account.connected ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: 4,
              }}
            >
              {account.username && (
                <span
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--gray-500)',
                    fontWeight: 500,
                  }}
                >
                  @{account.username}
                </span>
              )}
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                <a
                  href={`/auth/${account.platform}/start`}
                  className="btn btn-ghost btn-sm"
                  style={{ fontSize: 'var(--text-xs)' }}
                >
                  Reconnect
                </a>
                <button className="btn btn-danger-ghost btn-sm" style={{ fontSize: 'var(--text-xs)' }}>
                  Disconnect
                </button>
              </div>
            </div>
          ) : (
            <a href={`/auth/${account.platform}/start`} className="btn btn-primary btn-sm">
              Connect
            </a>
          )}
        </div>
      </div>

      {/* Setup instructions */}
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
              Open Developer Portal →
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Connect() {
  const [accounts, setAccounts] = useState<AccountStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<AccountsResponse>('/accounts')
      .then((data) => {
        setAccounts(data.accounts ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <motion.div
        className="page-header"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1 className="page-headline">Connect Accounts</h1>
        <p className="page-subhead">Link your social profiles to enable posting.</p>
      </motion.div>

      <motion.div
        style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', maxWidth: 720 }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
      >
        {loading
          ? [1, 2, 3, 4].map((i) => (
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
          : accounts.map((account) => (
              <AccountCard key={account.platform} account={account} />
            ))}
      </motion.div>
    </div>
  );
}
