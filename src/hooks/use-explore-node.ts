"use client";

import { useCallback } from "react";
import { useTreeStore } from "@/store/tree-store";
import type { NodeLevel } from "@/types/tree";

export function useExploreNode() {
  const nodes = useTreeStore((s) => s.nodes);
  const addChild = useTreeStore((s) => s.addChild);
  const setGenerationStatus = useTreeStore((s) => s.setGenerationStatus);

  return useCallback(
    async (nodeId: string) => {
      setGenerationStatus(nodeId, "generating");

      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nodeId, nodes }),
        });

        if (!res.ok) {
          throw new Error(`API error: ${res.status}`);
        }

        const data = (await res.json()) as {
          children: { label: string; description: string }[];
          level: NodeLevel;
        };

        for (const child of data.children) {
          addChild(nodeId, data.level, child.label, child.description);
        }

        setGenerationStatus(nodeId, "idle");
      } catch (error) {
        console.error("Explore error:", error);
        setGenerationStatus(nodeId, "error");
      }
    },
    [nodes, addChild, setGenerationStatus],
  );
}
