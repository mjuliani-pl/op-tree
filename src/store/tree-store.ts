import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { nanoid } from "nanoid";
import type { TreeNode, TreeState, NodeLevel, GenerationStatus } from "@/types/tree";
import { collectSubtreeIds } from "@/lib/utils";

interface TreeActions {
  addOutcome: (label: string, description?: string) => string;
  addChild: (
    parentId: string,
    level: NodeLevel,
    label: string,
    description?: string,
  ) => string;
  updateNode: (id: string, patch: Partial<Pick<TreeNode, "label" | "description">>) => void;
  deleteNode: (id: string) => void;
  deleteChildren: (parentId: string) => void;
  toggleCollapse: (id: string) => void;
  toggleLock: (id: string) => void;
  setSelectedNode: (id: string | null) => void;
  setGenerationStatus: (id: string, status: GenerationStatus) => void;
  setJiraUrl: (id: string, url: string) => void;
  clearAll: () => void;
}

const initialState: TreeState = {
  nodes: {},
  rootIds: [],
  selectedNodeId: null,
};

export const useTreeStore = create<TreeState & TreeActions>()(
  persist(
    immer((set) => ({
      ...initialState,

      addOutcome: (label, description) => {
        const id = nanoid();
        set((s) => {
          s.nodes[id] = {
            id,
            level: "outcome",
            label,
            description,
            parentId: null,
            childIds: [],
            isCollapsed: false,
            isLocked: false,
            generationStatus: "idle",
            createdAt: Date.now(),
          };
          s.rootIds.push(id);
        });
        return id;
      },

      addChild: (parentId, level, label, description) => {
        const id = nanoid();
        set((s) => {
          s.nodes[id] = {
            id,
            level,
            label,
            description,
            parentId,
            childIds: [],
            isCollapsed: false,
            isLocked: false,
            generationStatus: "idle",
            createdAt: Date.now(),
          };
          if (s.nodes[parentId]) {
            s.nodes[parentId].childIds.push(id);
          }
        });
        return id;
      },

      updateNode: (id, patch) => {
        set((s) => {
          const node = s.nodes[id];
          if (!node) return;
          if (patch.label !== undefined) node.label = patch.label;
          if (patch.description !== undefined) node.description = patch.description;
        });
      },

      deleteNode: (id) => {
        set((s) => {
          const node = s.nodes[id];
          if (!node) return;
          // Collect all descendants
          const subtreeIds = collectSubtreeIds(s.nodes, id);
          // Remove from parent
          if (node.parentId && s.nodes[node.parentId]) {
            const parent = s.nodes[node.parentId];
            parent.childIds = parent.childIds.filter((cid) => cid !== id);
          }
          // Remove from rootIds
          s.rootIds = s.rootIds.filter((rid) => rid !== id);
          // Delete all descendants + this node
          for (const did of subtreeIds) {
            delete s.nodes[did];
          }
          delete s.nodes[id];
          // Clear selection if deleted
          if (s.selectedNodeId === id || subtreeIds.includes(s.selectedNodeId!)) {
            s.selectedNodeId = null;
          }
        });
      },

      deleteChildren: (parentId) => {
        set((s) => {
          const parent = s.nodes[parentId];
          if (!parent) return;

          // Partition children into locked and unlocked
          const lockedChildIds: string[] = [];
          const unlockedChildIds: string[] = [];

          for (const cid of parent.childIds) {
            const child = s.nodes[cid];
            if (child?.isLocked) {
              lockedChildIds.push(cid);
            } else {
              unlockedChildIds.push(cid);
            }
          }

          // Only delete unlocked children and their entire subtrees
          const idsToDelete: string[] = [];
          for (const cid of unlockedChildIds) {
            idsToDelete.push(cid);
            idsToDelete.push(...collectSubtreeIds(s.nodes, cid));
          }

          for (const did of idsToDelete) {
            delete s.nodes[did];
          }

          // Keep only locked children
          parent.childIds = lockedChildIds;

          if (idsToDelete.includes(s.selectedNodeId!)) {
            s.selectedNodeId = null;
          }
        });
      },

      toggleCollapse: (id) => {
        set((s) => {
          const node = s.nodes[id];
          if (node) node.isCollapsed = !node.isCollapsed;
        });
      },

      toggleLock: (id) => {
        set((s) => {
          const node = s.nodes[id];
          if (node) node.isLocked = !node.isLocked;
        });
      },

      setSelectedNode: (id) => {
        set((s) => {
          s.selectedNodeId = id;
        });
      },

      setGenerationStatus: (id, status) => {
        set((s) => {
          const node = s.nodes[id];
          if (node) node.generationStatus = status;
        });
      },

      setJiraUrl: (id, url) => {
        set((s) => {
          const node = s.nodes[id];
          if (node) node.jiraUrl = url;
        });
      },

      clearAll: () => {
        set(() => ({ ...initialState }));
      },
    })),
    {
      name: "op-tree-storage",
      version: 2,
      migrate: (persisted, version) => {
        if (version < 2) {
          const state = persisted as TreeState;
          // Add isLocked: false to all existing nodes
          for (const id of Object.keys(state.nodes)) {
            if ((state.nodes[id] as unknown as Record<string, unknown>).isLocked === undefined) {
              state.nodes[id].isLocked = false;
            }
          }
          return state;
        }
        return persisted as TreeState & TreeActions;
      },
    },
  ),
);
