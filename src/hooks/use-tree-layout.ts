import { useMemo } from "react";
import { useTreeStore } from "@/store/tree-store";
import { computeLayout } from "@/lib/layout";

export function useTreeLayout() {
  const nodes = useTreeStore((s) => s.nodes);
  const rootIds = useTreeStore((s) => s.rootIds);

  return useMemo(() => computeLayout(nodes, rootIds), [nodes, rootIds]);
}
