"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  type NodeTypes,
  type EdgeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useTreeStore } from "@/store/tree-store";
import { useTreeLayout } from "@/hooks/use-tree-layout";
import { TreeNodeCard } from "./tree-node-card";
import { PulseEdge } from "./pulse-edge";
import { LEVEL_CONFIG } from "@/lib/constants";

const nodeTypes: NodeTypes = {
  treeNode: TreeNodeCard,
};

const edgeTypes: EdgeTypes = {
  pulseEdge: PulseEdge,
};

function TreeCanvasInner() {
  const { fitView } = useReactFlow();
  const { nodes: flowNodes, edges: flowEdges } = useTreeLayout();
  const setSelectedNode = useTreeStore((s) => s.setSelectedNode);
  const selectedNodeId = useTreeStore((s) => s.selectedNodeId);
  const deleteNode = useTreeStore((s) => s.deleteNode);
  const treeNodeCount = useTreeStore((s) => Object.keys(s.nodes).length);
  const prevCountRef = useRef(treeNodeCount);

  // Fit view when nodes are first added
  useEffect(() => {
    if (treeNodeCount > 0 && prevCountRef.current !== treeNodeCount) {
      setTimeout(() => fitView({ padding: 0.2, duration: 300 }), 50);
    }
    prevCountRef.current = treeNodeCount;
  }, [treeNodeCount, fitView]);

  // Fit on initial load
  useEffect(() => {
    if (treeNodeCount > 0) {
      setTimeout(() => fitView({ padding: 0.2, duration: 0 }), 100);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedNode(null);
      }
      if (
        (e.key === "Delete" || e.key === "Backspace") &&
        selectedNodeId &&
        !["INPUT", "TEXTAREA"].includes(
          (e.target as HTMLElement)?.tagName ?? "",
        )
      ) {
        e.preventDefault();
        deleteNode(selectedNodeId);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [selectedNodeId, setSelectedNode, deleteNode]);

  const handlePaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  const miniMapNodeColor = useCallback(
    (node: { data?: { treeNode?: { level?: string } } }) => {
      const level = node.data?.treeNode?.level;
      if (!level) return "#94a3b8";
      const colors: Record<string, string> = {
        outcome: "#3b82f6",
        opportunity: "#10b981",
        "sub-opportunity": "#f59e0b",
        implementation: "#8b5cf6",
      };
      return colors[level] ?? "#94a3b8";
    },
    [],
  );

  const defaultEdgeOptions = useMemo(
    () => ({
      style: { stroke: "#94a3b8", strokeWidth: 1.5 },
    }),
    [],
  );

  return (
    <ReactFlow
      nodes={flowNodes}
      edges={flowEdges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      defaultEdgeOptions={defaultEdgeOptions}
      onPaneClick={handlePaneClick}
      fitView
      fitViewOptions={{ padding: 0.2 }}
      minZoom={0.1}
      maxZoom={2}
      proOptions={{ hideAttribution: true }}
    >
      <Background color="#e2e8f0" gap={20} size={1} />
      <Controls position="bottom-left" />
      <MiniMap
        nodeColor={miniMapNodeColor}
        maskColor="rgba(255,255,255,0.7)"
        position="bottom-right"
        pannable
        zoomable
      />
    </ReactFlow>
  );
}

export function TreeCanvas() {
  return <TreeCanvasInner />;
}
