"use client";

import { ReactFlowProvider } from "@xyflow/react";
import { TreeCanvas } from "@/components/tree-canvas";
import { Toolbar } from "@/components/toolbar";
import { NodeDetailPanel } from "@/components/node-detail-panel";
import { EmptyState } from "@/components/empty-state";
import { useTreeStore } from "@/store/tree-store";

export default function Home() {
  const nodeCount = useTreeStore((s) => Object.keys(s.nodes).length);

  return (
    <main className="h-screen w-screen relative overflow-hidden bg-gray-50">
      <ReactFlowProvider>
        <Toolbar />
        {nodeCount === 0 ? <EmptyState /> : <TreeCanvas />}
        <NodeDetailPanel />
      </ReactFlowProvider>
    </main>
  );
}
