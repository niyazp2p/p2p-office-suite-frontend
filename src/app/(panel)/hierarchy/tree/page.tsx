"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  BackgroundVariant,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import dagre from "dagre";
import { Plus, RefreshCw } from "lucide-react";
import OrgTreeNode from "../components/OrgTreeNode";
import { ProvisionUserModal } from "../components/ProvisionUserModal";
import { UserDetailsDrawer } from "../components/UserDetailsDrawer";
import { TransferManagerModal } from "../components/TransferManagerModal";
import { UserService } from "@/lib/user-service";
import { OrgTreeNodeResponse, UserResponse } from "@/types/user";

const nodeWidth = 280;
const nodeHeight = 150;

// Dagre Layout computation
const getLayoutedElements = (nodes: Node[], edges: Edge[]) => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: "TB", nodesep: 50, ranksep: 70 });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  nodes.forEach((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    node.position = {
      x: nodeWithPosition.x - nodeWidth / 2,
      y: nodeWithPosition.y - nodeHeight / 2,
    };
  });

  return { nodes, edges };
};

export default function OrgTreePage() {
  // Explicit generic type parameters to prevent inference as never[]
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [allUsers, setAllUsers] = useState<UserResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isProvisionOpen, setIsProvisionOpen] = useState(false);
  const [provisionManagerId, setProvisionManagerId] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserResponse | null>(null);
  const [transferTarget, setTransferTarget] = useState<UserResponse | null>(null);

  const nodeTypes = useMemo(() => ({ orgNode: OrgTreeNode }), []);

  const handleInspect = useCallback((userId: string) => {
    UserService.getUserById(userId)
      .then(setSelectedUser)
      .catch((err: unknown) => {
        alert(err instanceof Error ? err.message : "Failed to load user profile");
      });
  }, []);

  const handleAddReport = useCallback((managerId: string) => {
    setProvisionManagerId(managerId);
    setIsProvisionOpen(true);
  }, []);

  // Recursively convert n-ary tree to React Flow nodes & edges
  const flattenTree = useCallback(
    (treeNodes: OrgTreeNodeResponse[]): { rawNodes: Node[]; rawEdges: Edge[] } => {
      const rawNodes: Node[] = [];
      const rawEdges: Edge[] = [];

      const traverse = (node: OrgTreeNodeResponse, parentId: string | null) => {
        rawNodes.push({
          id: node.id,
          type: "orgNode",
          position: { x: 0, y: 0 },
          data: {
            id: node.id,
            employee_code: node.employee_code,
            name: node.name,
            role: node.role,
            department: node.department,
            designation: node.designation,
            childCount: node.children?.length || 0,
            onInspect: handleInspect,
            onAddReport: handleAddReport,
          },
        });

        if (parentId) {
          rawEdges.push({
            id: `e-${parentId}-${node.id}`,
            source: parentId,
            target: node.id,
            type: "smoothstep",
            animated: true,
            style: { stroke: "#0066FF", strokeWidth: 2 },
          });
        }

        if (node.children && node.children.length > 0) {
          node.children.forEach((child) => traverse(child, node.id));
        }
      };

      treeNodes.forEach((root) => traverse(root, null));
      return { rawNodes, rawEdges };
    },
    [handleInspect, handleAddReport]
  );

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [treeData, directory] = await Promise.all([
        UserService.getOrgTree(),
        UserService.listUsers({ limit: 100 }),
      ]);
      setAllUsers(directory);

      const { rawNodes, rawEdges } = flattenTree(treeData);
      const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
        rawNodes,
        rawEdges
      );
      setNodes(layoutedNodes);
      setEdges(layoutedEdges);
    } catch (err: unknown) {
      console.error("Failed to load organization tree:", err);
    } finally {
      setIsLoading(false);
    }
  }, [flattenTree, setNodes, setEdges]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="h-[calc(100vh-14rem)] w-full flex flex-col relative">
      {/* Top action toolbar */}
      <div className="flex items-center justify-between pb-4 border-b border-p2p-slate mb-2">
        <div>
          <h2 className="text-base font-bold text-p2p-navy font-display">
            Hierarchical Organization Tree
          </h2>
          <p className="text-xs text-p2p-ink-muted">
            Directed Acyclic Graph (DAG) powered by Materialized Path indexing
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => loadData()}
            className="p-2 rounded-xl border border-p2p-slate hover:border-p2p-electric text-p2p-ink-muted hover:text-p2p-navy bg-p2p-frost transition-colors cursor-pointer"
            title="Refresh Canvas"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-p2p-electric" : ""}`} />
          </button>

          <button
            onClick={() => {
              setProvisionManagerId(null);
              setIsProvisionOpen(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-p2p-cobalt hover:bg-p2p-cobalt-hover text-white text-xs font-semibold flex items-center gap-1.5 shadow-cobalt-glow transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Provision Node</span>
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 w-full bg-p2p-frost/60 rounded-2xl border border-p2p-slate overflow-hidden relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          minZoom={0.2}
          maxZoom={1.5}
        >
          <Background color="#CBD5E1" gap={20} size={1} variant={BackgroundVariant.Dots} />
          <Controls className="!bg-white !border !border-p2p-slate !rounded-xl !shadow-sm" />
        </ReactFlow>
      </div>

      {/* Modals & Drawers */}
      <ProvisionUserModal
        isOpen={isProvisionOpen}
        onClose={() => setIsProvisionOpen(false)}
        onUserCreated={() => loadData()}
        preselectedManagerId={provisionManagerId}
        existingUsers={allUsers}
      />

      <UserDetailsDrawer
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
        onOpenTransfer={(u) => setTransferTarget(u)}
        onDeactivateSuccess={() => loadData()}
      />

      <TransferManagerModal
        isOpen={!!transferTarget}
        targetUser={transferTarget}
        candidateManagers={allUsers}
        onClose={() => setTransferTarget(null)}
        onTransferSuccess={() => loadData()}
      />
    </div>
  );
}