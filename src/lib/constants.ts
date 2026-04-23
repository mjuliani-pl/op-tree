import type { NodeLevel } from "@/types/tree";

export const LEVEL_CONFIG: Record<
  NodeLevel,
  {
    label: string;
    color: string;
    bg: string;
    border: string;
    badge: string;
  }
> = {
  outcome: {
    label: "Outcome",
    color: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-300",
    badge: "bg-blue-100 text-blue-700",
  },
  opportunity: {
    label: "Opportunity",
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-300",
    badge: "bg-emerald-100 text-emerald-700",
  },
  "sub-opportunity": {
    label: "Sub-Opportunity",
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-300",
    badge: "bg-amber-100 text-amber-700",
  },
  implementation: {
    label: "Implementation",
    color: "text-purple-700",
    bg: "bg-purple-50",
    border: "border-purple-300",
    badge: "bg-purple-100 text-purple-700",
  },
};

export const NODE_WIDTH = 280;
export const NODE_HEIGHT = 120;
export const NODE_SEP = 40;
export const RANK_SEP = 80;
