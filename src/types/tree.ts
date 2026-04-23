export type NodeLevel =
  | "outcome"
  | "opportunity"
  | "sub-opportunity"
  | "implementation";

export type GenerationStatus = "idle" | "generating" | "error";

export interface TreeNode {
  id: string;
  level: NodeLevel;
  label: string;
  description?: string;
  parentId: string | null;
  childIds: string[];
  isCollapsed: boolean;
  isLocked: boolean;
  generationStatus: GenerationStatus;
  jiraUrl?: string;
  createdAt: number;
}

export interface TreeState {
  nodes: Record<string, TreeNode>;
  rootIds: string[];
  selectedNodeId: string | null;
}

export const CHILD_LEVEL: Record<NodeLevel, NodeLevel | null> = {
  outcome: "opportunity",
  opportunity: "sub-opportunity",
  "sub-opportunity": "implementation",
  implementation: null,
};
