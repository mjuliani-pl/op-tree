import type { NodeLevel } from "@/types/tree";

const COLOR_MAP: Record<NodeLevel, string> = {
  outcome: "#1d4ed8",        // blue-700
  opportunity: "#047857",    // emerald-700
  "sub-opportunity": "#b45309", // amber-700
  implementation: "#7e22ce", // purple-700
};

interface LevelIconProps {
  level: NodeLevel;
  size?: number;
  className?: string;
}

function OutcomeIcon({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="6" stroke={color} strokeWidth="2" />
      <circle cx="8" cy="8" r="2.5" fill={color} />
    </svg>
  );
}

function OpportunityIcon({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <rect
        x="8"
        y="1.5"
        width="9"
        height="9"
        rx="1.5"
        transform="rotate(45 8 1.5)"
        stroke={color}
        strokeWidth="2"
      />
    </svg>
  );
}

function SubOpportunityIcon({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path
        d="M8 2L14 13H2L8 2Z"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ImplementationIcon({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <rect
        x="2"
        y="2"
        width="12"
        height="12"
        rx="2"
        stroke={color}
        strokeWidth="2"
      />
    </svg>
  );
}

export function LevelIcon({ level, size = 14, className }: LevelIconProps) {
  const color = COLOR_MAP[level];
  const iconMap: Record<NodeLevel, React.ReactNode> = {
    outcome: <OutcomeIcon color={color} size={size} />,
    opportunity: <OpportunityIcon color={color} size={size} />,
    "sub-opportunity": <SubOpportunityIcon color={color} size={size} />,
    implementation: <ImplementationIcon color={color} size={size} />,
  };

  return (
    <span className={`inline-flex items-center shrink-0 ${className ?? ""}`}>
      {iconMap[level]}
    </span>
  );
}
