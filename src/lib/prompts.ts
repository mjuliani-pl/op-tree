import type { TreeNode, NodeLevel } from "@/types/tree";
import { CHILD_LEVEL } from "@/types/tree";

const LEVEL_DESCRIPTIONS: Record<NodeLevel, string> = {
  outcome:
    "a high-level desired result or business goal",
  opportunity:
    "a strategic opportunity area that could help achieve the parent outcome",
  "sub-opportunity":
    "a more specific, actionable opportunity within the parent opportunity",
  implementation:
    "a concrete, implementable solution or feature that addresses the parent sub-opportunity",
};

export function buildPrompt(
  ancestryChain: TreeNode[],
  targetLevel: NodeLevel,
): string {
  const currentNode = ancestryChain[ancestryChain.length - 1];
  const childLevel = CHILD_LEVEL[currentNode.level];
  if (!childLevel) throw new Error(`Cannot explore ${currentNode.level} nodes`);

  const ancestryContext = ancestryChain
    .map(
      (n, i) =>
        `${"  ".repeat(i)}[${n.level.toUpperCase()}] ${n.label}${n.description ? ` — ${n.description}` : ""}`,
    )
    .join("\n");

  return `You are a product strategy expert helping build an Opportunity Solution Tree.

Given the following ancestry chain (from root outcome to the current node):

${ancestryContext}

Generate 2-3 ${childLevel}s for the current node "${currentNode.label}".

Each ${childLevel} is ${LEVEL_DESCRIPTIONS[childLevel]}.

Requirements:
- Each suggestion should be distinct and non-overlapping
- Be specific and actionable, not vague
- Keep labels concise (under 60 characters)
- Descriptions should be 1-2 sentences explaining the rationale
- Consider the full context from root outcome down to this node`;
}
