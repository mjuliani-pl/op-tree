"use client";

import { useState } from "react";
import { useTreeStore } from "@/store/tree-store";
import { AddOutcomeDialog } from "./add-outcome-dialog";

export function Toolbar() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const clearAll = useTreeStore((s) => s.clearAll);
  const nodeCount = useTreeStore((s) => Object.keys(s.nodes).length);

  return (
    <>
      <div className="absolute top-4 left-4 z-30 flex items-center gap-2">
        <div className="bg-white/90 backdrop-blur rounded-xl shadow-md border border-gray-200 px-3 py-2 flex items-center gap-3">
          <h1 className="text-sm font-bold text-gray-800 select-none">
            Opportunity Tree
          </h1>
          <div className="w-px h-5 bg-gray-200" />
          <button
            onClick={() => setDialogOpen(true)}
            className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            + Add Outcome
          </button>
          {nodeCount > 0 && (
            <button
              onClick={() => {
                if (confirm("Clear the entire tree?")) clearAll();
              }}
              className="px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
            >
              Clear All
            </button>
          )}
          <span className="text-[10px] text-gray-400 tabular-nums">
            {nodeCount} nodes
          </span>
        </div>
      </div>

      <AddOutcomeDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
      />
    </>
  );
}
