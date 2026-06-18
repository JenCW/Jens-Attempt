import Link from "next/link";
import Image from "next/image";

interface EnzoLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export default function EnzoLogo({ className = "", size = "md", showTagline = false }: EnzoLogoProps) {
  const sizes = {
    sm: { width: 70, height: 23 },
    md: { width: 85, height: 28 },
    lg: { width: 150, height: 50 },
  };

  return (
    <Link 
      href="/" 
      className={`inline-flex flex-col items-start ${className}`}
      data-testid="link-logo"
    >
      <div className="relative transition-all hover:scale-105">
        <Image
          src="/images/Enzo_Site_Logo.webp"
          alt="Enzo Maldini"
          width={sizes[size].width}
          height={sizes[size].height}
          className="object-contain h-auto transition-all duration-300 relative z-10"
          priority
        />
      </div>
      {showTagline && (
        <span className="text-xs text-white font-semibold mt-1 hero-title-white">
          The Ferrari of Home Loans
        </span>
      )}
    </Link>
  );
}
