import { Linkedin, Twitter, Instagram, Facebook, FileText, type LucideIcon } from "lucide-react";

// Ported 1:1 from hub/marketing-agent/src/components/PlatformBadge.tsx.

type Platform = "linkedin" | "twitter" | "instagram" | "facebook" | "blog";

interface PlatformBadgeProps {
  platform: Platform;
  variant?: "filled" | "outline";
  size?: "sm" | "md";
}

const PLATFORM_CONFIG: Record<Platform, { label: string; Icon: LucideIcon }> = {
  linkedin: { label: "LinkedIn", Icon: Linkedin },
  twitter: { label: "Twitter", Icon: Twitter },
  instagram: { label: "Instagram", Icon: Instagram },
  facebook: { label: "Facebook", Icon: Facebook },
  blog: { label: "Blog", Icon: FileText },
};

export function PlatformBadge({ platform, variant = "filled", size = "sm" }: PlatformBadgeProps) {
  const { label, Icon } = PLATFORM_CONFIG[platform];
  const iconSize = size === "sm" ? 10 : 12;

  return (
    <span className={`platform-badge ${variant}`}>
      <Icon size={iconSize} />
      {label}
    </span>
  );
}
