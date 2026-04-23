"use client";

import { useState } from "react";
import { AddOutcomeDialog } from "./add-outcome-dialog";

function TreeIllustration() {
  return (
    <svg
      width="80"
      height="80"
      viewBox="0 0 80 80"
      fill="none"
      className="mx-auto mb-4"
    >
      {/* Trunk */}
      <rect x="36" y="50" width="8" height="16" rx="2" fill="#d1d5db" />
      {/* Canopy layers */}
      <ellipse cx="40" cy="38" rx="22" ry="16" fill="#e5e7eb" />
      <ellipse cx="40" cy="34" rx="18" ry="13" fill="#d1d5db" />
      <ellipse cx="40" cy="30" rx="13" ry="10" fill="#9ca3af" />
      {/* Nodes */}
      <circle cx="40" cy="24" r="4" fill="#3b82f6" />
      <circle cx="28" cy="36" r="3" fill="#10b981" />
      <circle cx="52" cy="36" r="3" fill="#10b981" />
      <circle cx="22" cy="44" r="2.5" fill="#f59e0b" />
      <circle cx="34" cy="46" r="2.5" fill="#f59e0b" />
      <circle cx="46" cy="46" r="2.5" fill="#f59e0b" />
      <circle cx="58" cy="44" r="2.5" fill="#f59e0b" />
      {/* Connecting lines */}
      <line x1="40" y1="28" x2="28" y2="33" stroke="#6b7280" strokeWidth="1" />
      <line x1="40" y1="28" x2="52" y2="33" stroke="#6b7280" strokeWidth="1" />
      <line x1="28" y1="39" x2="22" y2="42" stroke="#6b7280" strokeWidth="0.8" />
      <line x1="28" y1="39" x2="34" y2="44" stroke="#6b7280" strokeWidth="0.8" />
      <line x1="52" y1="39" x2="46" y2="44" stroke="#6b7280" strokeWidth="0.8" />
      <line x1="52" y1="39" x2="58" y2="42" stroke="#6b7280" strokeWidth="0.8" />
    </svg>
  );
}

export function EmptyState() {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center max-w-md px-6">
          <TreeIllustration />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Your Opportunity Tree is Empty
          </h2>
          <p className="text-sm text-gray-500 mb-6 leading-relaxed">
            Start by adding a high-level outcome you want to achieve. Then use
            AI to explore opportunities, sub-opportunities, and implementations.
          </p>
          <button
            onClick={() => setDialogOpen(true)}
            className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
          >
            + Add Your First Outcome
          </button>
        </div>
      </div>

      <AddOutcomeDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
      />
    </>
  );
}
