import type { TreeNode } from "@/types/tree";

/** Collect all descendant IDs (not including the node itself). */
export function collectSubtreeIds(
  nodes: Record<string, TreeNode>,
  nodeId: string,
): string[] {
  const result: string[] = [];
  const stack = [...(nodes[nodeId]?.childIds ?? [])];
  while (stack.length) {
    const id = stack.pop()!;
    result.push(id);
    const node = nodes[id];
    if (node) stack.push(...node.childIds);
  }
  return result;
}

/** Walk up the tree to collect the ancestry chain (root-first). */
export function getAncestryChain(
  nodes: Record<string, TreeNode>,
  nodeId: string,
): TreeNode[] {
  const chain: TreeNode[] = [];
  let current: TreeNode | undefined = nodes[nodeId];
  while (current) {
    chain.unshift(current);
    current = current.parentId ? nodes[current.parentId] : undefined;
  }
  return chain;
}

/** Count all hidden descendants below a collapsed node. */
export function countHiddenDescendants(
  nodes: Record<string, TreeNode>,
  nodeId: string,
): number {
  return collectSubtreeIds(nodes, nodeId).length;
}
