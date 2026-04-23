"use client";

import { memo, useCallback, useState } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { motion } from "motion/react";
import type { TreeNode } from "@/types/tree";
import { CHILD_LEVEL } from "@/types/tree";
import { LEVEL_CONFIG } from "@/lib/constants";
import { countHiddenDescendants } from "@/lib/utils";
import { useTreeStore } from "@/store/tree-store";
import { LevelIcon } from "./level-icons";

interface TreeNodeData {
  treeNode: TreeNode;
  [key: string]: unknown;
}

function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="5" y="5" width="9" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M3 8.5L6.5 12L13 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function JiraIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 5v6M5 8h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function TreeNodeCardInner({ data, id }: NodeProps) {
  const { treeNode } = data as TreeNodeData;
  const config = LEVEL_CONFIG[treeNode.level];
  const canExplore = CHILD_LEVEL[treeNode.level] !== null;
  const hasChildren = treeNode.childIds.length > 0;
  const isGenerating = treeNode.generationStatus === "generating";
  const isError = treeNode.generationStatus === "error";

  const nodes = useTreeStore((s) => s.nodes);
  const selectedNodeId = useTreeStore((s) => s.selectedNodeId);
  const setSelectedNode = useTreeStore((s) => s.setSelectedNode);
  const toggleCollapse = useTreeStore((s) => s.toggleCollapse);
  const setJiraUrl = useTreeStore((s) => s.setJiraUrl);
  const isSelected = selectedNodeId === id;

  const [isHovered, setIsHovered] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied">("idle");
  const [jiraLoading, setJiraLoading] = useState(false);

  const hiddenCount = treeNode.isCollapsed
    ? countHiddenDescendants(nodes, id)
    : 0;

  const handleSelect = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (jiraLoading) return;
      setSelectedNode(isSelected ? null : id);
    },
    [id, isSelected, setSelectedNode, jiraLoading],
  );

  const handleCollapse = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      toggleCollapse(id);
    },
    [id, toggleCollapse],
  );

  const handleCopy = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      const text = treeNode.description
        ? `${treeNode.label}\n${treeNode.description}`
        : treeNode.label;
      try {
        await navigator.clipboard.writeText(text);
        setCopyState("copied");
        setTimeout(() => setCopyState("idle"), 1500);
      } catch {
        // clipboard not available
      }
    },
    [treeNode.label, treeNode.description],
  );

  const handleCreateJira = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      if (jiraLoading || treeNode.jiraUrl) return;
      setJiraLoading(true);
      try {
        const res = await fetch("/api/jira/create-ticket", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nodeId: id, nodes }),
        });
        if (!res.ok) throw new Error("Failed to create ticket");
        const { url } = await res.json();
        setJiraUrl(id, url);
      } catch {
        // silently fail
      } finally {
        setJiraLoading(false);
      }
    },
    [id, nodes, jiraLoading, treeNode.jiraUrl, setJiraUrl],
  );

  const handleJiraLinkClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (treeNode.jiraUrl) window.open(treeNode.jiraUrl, "_blank");
    },
    [treeNode.jiraUrl],
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`
        relative w-[280px] rounded-xl border-2 shadow-sm cursor-pointer
        transition-shadow duration-150
        ${config.bg} ${config.border}
        ${isSelected ? "ring-2 ring-offset-2 ring-blue-500 shadow-md" : "hover:shadow-md"}
        ${isGenerating ? "animate-pulse" : ""}
        ${jiraLoading ? "pointer-events-none opacity-70" : ""}
      `}
      onClick={handleSelect}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Loading overlay */}
      {jiraLoading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center rounded-xl bg-white/60">
          <span className="inline-block h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Source handle (left) */}
      {treeNode.parentId && (
        <Handle
          type="target"
          position={Position.Left}
          className="!w-2 !h-2 !bg-gray-400 !border-0"
        />
      )}

      {/* Hover overlay actions */}
      {isHovered && !jiraLoading && (
        <div className="absolute top-1.5 right-1.5 z-10 flex items-center gap-1">
          <button
            onClick={handleCopy}
            className="p-1 rounded bg-white/90 border border-gray-200 text-gray-500 hover:text-gray-800 hover:bg-white transition-colors shadow-sm"
            title="Copy to clipboard"
          >
            {copyState === "copied" ? (
              <span className="text-green-600"><CheckIcon /></span>
            ) : (
              <CopyIcon />
            )}
          </button>
          {!treeNode.jiraUrl && (
            <button
              onClick={handleCreateJira}
              className="p-1 rounded bg-white/90 border border-gray-200 text-gray-500 hover:text-blue-700 hover:bg-white transition-colors shadow-sm"
              title="Create Jira ticket"
            >
              <JiraIcon />
            </button>
          )}
        </div>
      )}

      <div className="p-3">
        {/* Header row */}
        <div className="flex items-center gap-1.5 mb-1">
          <LevelIcon level={treeNode.level} size={14} />
          <span
            className={`text-[10px] font-semibold uppercase tracking-wider ${config.color}`}
          >
            {config.label}
          </span>
          {treeNode.isLocked && (
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" className="ml-auto text-amber-600">
              <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          )}
          {isError && (
            <span className={`${treeNode.isLocked ? "" : "ml-auto"} text-[10px] text-red-600 font-medium`}>
              Error
            </span>
          )}
        </div>

        {/* Label */}
        <p className="text-sm font-medium text-gray-900 leading-snug line-clamp-2">
          {treeNode.label}
        </p>

        {/* Description preview */}
        {treeNode.description && (
          <p className="text-[11px] text-gray-500 mt-1 line-clamp-1">
            {treeNode.description}
          </p>
        )}

        {/* Footer actions */}
        <div className="flex items-center gap-1.5 mt-2">
          {hasChildren && (
            <button
              onClick={handleCollapse}
              className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
            >
              {treeNode.isCollapsed ? `Expand (+${hiddenCount})` : "Collapse"}
            </button>
          )}
          {treeNode.jiraUrl && (
            <button
              onClick={handleJiraLinkClick}
              className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 hover:bg-blue-200 text-blue-700 transition-colors flex items-center gap-1"
            >
              <JiraIcon /> Jira
            </button>
          )}
        </div>
      </div>

      {/* Target handle (right) */}
      {canExplore && (
        <Handle
          type="source"
          position={Position.Right}
          className="!w-2 !h-2 !bg-gray-400 !border-0"
        />
      )}
    </motion.div>
  );
}

export const TreeNodeCard = memo(TreeNodeCardInner);
