import dagre from "@dagrejs/dagre";
import type { Node, Edge } from "@xyflow/react";
import type { TreeNode } from "@/types/tree";
import { NODE_WIDTH, NODE_HEIGHT, NODE_SEP, RANK_SEP } from "./constants";

export interface LayoutResult {
  nodes: Node[];
  edges: Edge[];
}

/**
 * Convert flat TreeState into positioned React Flow nodes and edges.
 * Skips subtrees below collapsed nodes.
 */
export function computeLayout(
  treeNodes: Record<string, TreeNode>,
  rootIds: string[],
): LayoutResult {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: "LR", nodesep: NODE_SEP, ranksep: RANK_SEP });

  const visibleIds = new Set<string>();
  const edgePairs: [string, string][] = [];

  // BFS to collect visible nodes (stop at collapsed)
  const queue = [...rootIds];
  while (queue.length) {
    const id = queue.shift()!;
    const node = treeNodes[id];
    if (!node) continue;
    visibleIds.add(id);
    g.setNode(id, { width: NODE_WIDTH, height: NODE_HEIGHT });

    if (!node.isCollapsed) {
      for (const childId of node.childIds) {
        edgePairs.push([id, childId]);
        queue.push(childId);
      }
    }
  }

  for (const [source, target] of edgePairs) {
    if (visibleIds.has(source) && visibleIds.has(target)) {
      g.setEdge(source, target);
    }
  }

  dagre.layout(g);

  const flowNodes: Node[] = [];
  for (const id of visibleIds) {
    const pos = g.node(id);
    const treeNode = treeNodes[id];
    if (!pos || !treeNode) continue;
    flowNodes.push({
      id,
      type: "treeNode",
      position: { x: pos.x - NODE_WIDTH / 2, y: pos.y - NODE_HEIGHT / 2 },
      data: { treeNode },
    });
  }

  const generatingIds = new Set(
    Object.values(treeNodes)
      .filter((n) => n.generationStatus === "generating")
      .map((n) => n.id),
  );

  const flowEdges: Edge[] = edgePairs
    .filter(([s, t]) => visibleIds.has(s) && visibleIds.has(t))
    .map(([source, target]) => ({
      id: `${source}->${target}`,
      source,
      target,
      type: generatingIds.has(source) ? "pulseEdge" : "smoothstep",
      animated: generatingIds.has(source),
    }));

  return { nodes: flowNodes, edges: flowEdges };
}
