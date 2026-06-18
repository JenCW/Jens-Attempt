import { Mail, MessageSquare, Phone, type LucideIcon } from 'lucide-react';

export type Channel = 'email' | 'sms' | 'voice';

interface ChannelBadgeProps {
  channel: Channel;
  variant?: 'filled' | 'outline';
  size?: 'sm' | 'md';
}

const CHANNEL_CONFIG: Record<Channel, { label: string; Icon: LucideIcon }> = {
  email: { label: 'Email', Icon: Mail },
  sms: { label: 'SMS', Icon: MessageSquare },
  voice: { label: 'Voice', Icon: Phone },
};

export function ChannelBadge({ channel, variant = 'filled', size = 'sm' }: ChannelBadgeProps) {
  const { label, Icon } = CHANNEL_CONFIG[channel];
  const iconSize = size === 'sm' ? 10 : 12;

  return (
    <span className={`platform-badge ${variant}`}>
      <Icon size={iconSize} />
      {label}
    </span>
  );
}
