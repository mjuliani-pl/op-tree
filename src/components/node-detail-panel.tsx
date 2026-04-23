"use client";

import { useState, useEffect, useCallback } from "react";
import { useTreeStore } from "@/store/tree-store";
import { useExploreNode } from "@/hooks/use-explore-node";
import { LEVEL_CONFIG } from "@/lib/constants";
import { CHILD_LEVEL } from "@/types/tree";
import { LevelIcon } from "./level-icons";

function LockIcon({ locked, size = 16 }: { locked: boolean; size?: number }) {
  if (locked) {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
        <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5 7V5a3 3 0 0 1 6 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function NodeDetailPanel() {
  const selectedNodeId = useTreeStore((s) => s.selectedNodeId);
  const nodes = useTreeStore((s) => s.nodes);
  const updateNode = useTreeStore((s) => s.updateNode);
  const deleteNode = useTreeStore((s) => s.deleteNode);
  const deleteChildren = useTreeStore((s) => s.deleteChildren);
  const toggleLock = useTreeStore((s) => s.toggleLock);
  const setSelectedNode = useTreeStore((s) => s.setSelectedNode);
  const explore = useExploreNode();

  const node = selectedNodeId ? nodes[selectedNodeId] : null;

  const [editLabel, setEditLabel] = useState("");
  const [editDesc, setEditDesc] = useState("");

  useEffect(() => {
    if (node) {
      setEditLabel(node.label);
      setEditDesc(node.description ?? "");
    }
  }, [node]);

  const handleSave = useCallback(() => {
    if (!selectedNodeId) return;
    updateNode(selectedNodeId, {
      label: editLabel.trim() || node!.label,
      description: editDesc.trim() || undefined,
    });
  }, [selectedNodeId, editLabel, editDesc, updateNode, node]);

  const handleDelete = useCallback(() => {
    if (!selectedNodeId) return;
    const isOutcome = node?.level === "outcome";
    if (isOutcome && !confirm("Delete this outcome and all its children?")) return;
    deleteNode(selectedNodeId);
  }, [selectedNodeId, node, deleteNode]);

  const handleRegenerate = useCallback(() => {
    if (!selectedNodeId || !node) return;
    if (node.childIds.length > 0) {
      const lockedCount = node.childIds.filter(
        (cid) => nodes[cid]?.isLocked,
      ).length;
      const msg =
        lockedCount > 0
          ? `This will replace unlocked children (${lockedCount} locked node${lockedCount > 1 ? "s" : ""} will be preserved). Continue?`
          : "This will replace all children. Continue?";
      if (!confirm(msg)) return;
    }
    deleteChildren(selectedNodeId);
    explore(selectedNodeId);
  }, [selectedNodeId, node, nodes, deleteChildren, explore]);

  const handleExplore = useCallback(() => {
    if (!selectedNodeId) return;
    explore(selectedNodeId);
  }, [selectedNodeId, explore]);

  const handleToggleLock = useCallback(() => {
    if (!selectedNodeId) return;
    toggleLock(selectedNodeId);
  }, [selectedNodeId, toggleLock]);

  if (!node) return null;

  const config = LEVEL_CONFIG[node.level];
  const canExplore = CHILD_LEVEL[node.level] !== null;
  const hasChildren = node.childIds.length > 0;
  const isGenerating = node.generationStatus === "generating";

  return (
    <div className="fixed top-0 right-0 h-full w-80 bg-white border-l border-gray-200 shadow-lg z-40 flex flex-col">
      {/* Header */}
      <div className={`px-4 py-3 border-b ${config.bg}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <LevelIcon level={node.level} size={16} />
            <span className={`text-xs font-semibold uppercase ${config.color}`}>
              {config.label}
            </span>
          </div>
          <button
            onClick={() => setSelectedNode(null)}
            className="text-gray-400 hover:text-gray-600 text-lg leading-none"
          >
            ×
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Label
          </label>
          <input
            type="text"
            value={editLabel}
            onChange={(e) => setEditLabel(e.target.value)}
            onBlur={handleSave}
            className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Description
          </label>
          <textarea
            value={editDesc}
            onChange={(e) => setEditDesc(e.target.value)}
            onBlur={handleSave}
            rows={4}
            className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
          />
        </div>

        {node.generationStatus === "error" && (
          <div className="text-xs text-red-600 bg-red-50 rounded-lg p-2">
            Generation failed. Try again.
          </div>
        )}

        {/* Actions */}
        <div className="space-y-2 pt-2">
          {/* Lock / Unlock */}
          <button
            onClick={handleToggleLock}
            className={`w-full px-3 py-2 text-sm font-medium rounded-lg border transition-colors flex items-center justify-center gap-2 ${
              node.isLocked
                ? "text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100"
                : "text-gray-600 bg-gray-50 border-gray-200 hover:bg-gray-100"
            }`}
          >
            <LockIcon locked={node.isLocked} size={14} />
            {node.isLocked ? "Unlock Node" : "Lock Node"}
          </button>

          {canExplore && !hasChildren && (
            <button
              onClick={handleExplore}
              disabled={isGenerating}
              className="w-full px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <span className="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating…
                </>
              ) : (
                "Explore"
              )}
            </button>
          )}

          {canExplore && hasChildren && (
            <button
              onClick={handleRegenerate}
              disabled={isGenerating}
              className="w-full px-3 py-2 text-sm font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 disabled:opacity-50 transition-colors"
            >
              Regenerate Children
            </button>
          )}

          <button
            onClick={handleDelete}
            className="w-full px-3 py-2 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
          >
            Delete
          </button>
        </div>

        {/* Meta */}
        <div className="text-[10px] text-gray-400 pt-2 border-t border-gray-100">
          <p>ID: {node.id}</p>
          <p>Created: {new Date(node.createdAt).toLocaleString()}</p>
          <p>Children: {node.childIds.length}</p>
          {node.isLocked && <p className="text-amber-600 font-medium">Locked</p>}
        </div>
      </div>
    </div>
  );
}
