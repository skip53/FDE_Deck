import { useEffect, useMemo, useRef } from "react";
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  type Edge,
  type Node,
  useNodesState,
} from "@xyflow/react";
import type {
  KnowledgeEdge,
  KnowledgeNode,
  KnowledgeNodePosition,
  UniversalKnowledgeObject,
} from "../types";

interface GraphViewProps {
  knowledgeObject: UniversalKnowledgeObject;
  selectedNodeId?: string;
  onSelectNode: (nodeId: string) => void;
  onNodePositionsChange: (updates: Array<{ id: string; position: KnowledgeNodePosition }>) => void;
}

const nodeColors: Record<string, { background: string; border: string }> = {
  entity: { background: "#fffaf0", border: "#232821" },
  concept: { background: "#dfead7", border: "#244f46" },
  question: { background: "#f5dfb5", border: "#8a5a22" },
  assumption: { background: "#ead6c7", border: "#7b3f2a" },
  evidence: { background: "#d7e7ed", border: "#315766" },
  conclusion: { background: "#20251f", border: "#20251f" },
  event: { background: "#e8dfec", border: "#594968" },
  rule: { background: "#eee6c8", border: "#63592d" },
};

function getNodeStyle(node: KnowledgeNode, selectedNodeId?: string) {
  const palette = nodeColors[node.type] ?? nodeColors.concept;
  const isConclusion = node.type === "conclusion";
  const selected = node.id === selectedNodeId;

  return {
    background: palette.background,
    border: `2px solid ${selected ? "#c49a32" : palette.border}`,
    color: isConclusion ? "#fffaf0" : "#20251f",
    borderRadius: 4,
    boxShadow: selected ? "5px 5px 0 #c49a32" : "4px 4px 0 #232821",
    fontSize: 12,
    fontWeight: 800,
    width: 170,
    minHeight: 54,
  };
}

function nodePosition(index: number) {
  const col = index % 3;
  const row = Math.floor(index / 3);
  const stagger = row % 2 === 0 ? 0 : 80;
  return { x: col * 250 + stagger, y: row * 145 };
}

function mapNodes(nodes: KnowledgeNode[], selectedNodeId?: string): Node[] {
  return nodes.map((node, index) => ({
    id: node.id,
    position: node.position ?? nodePosition(index),
    data: {
      label: (
        <div>
          <div className="text-[10px] uppercase opacity-70">{node.type}</div>
          <div>{node.label}</div>
        </div>
      ),
    },
    style: getNodeStyle(node, selectedNodeId),
  }));
}

function mapEdges(edges: KnowledgeEdge[]): Edge[] {
  return edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.label || edge.type,
    animated: edge.type === "supports" || edge.type === "derives",
    style: { stroke: "#244f46", strokeWidth: 2 },
    labelStyle: {
      fill: "#20251f",
      fontSize: 11,
      fontWeight: 800,
    },
    labelBgStyle: {
      fill: "#fffaf0",
      fillOpacity: 0.9,
    },
  }));
}

export function GraphView({
  knowledgeObject,
  selectedNodeId,
  onSelectNode,
  onNodePositionsChange,
}: GraphViewProps) {
  const initialNodes = useMemo(
    () => mapNodes(knowledgeObject.nodes, selectedNodeId),
    [knowledgeObject.nodes, selectedNodeId],
  );
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const graphIdRef = useRef(knowledgeObject.metadata.runId);
  const edges = useMemo(() => mapEdges(knowledgeObject.edges), [knowledgeObject.edges]);
  const handleNodeDragStop = (_: unknown, node: Node) => {
    onNodePositionsChange([{ id: node.id, position: node.position }]);
  };

  useEffect(() => {
    const mappedNodes = mapNodes(knowledgeObject.nodes, selectedNodeId);
    setNodes((currentNodes) => {
      const graphChanged = graphIdRef.current !== knowledgeObject.metadata.runId;
      graphIdRef.current = knowledgeObject.metadata.runId;

      if (graphChanged) return mappedNodes;

      const positionById = new Map(currentNodes.map((node) => [node.id, node.position]));
      return mappedNodes.map((node) => ({
        ...node,
        position: positionById.get(node.id) ?? node.position,
      }));
    });
  }, [knowledgeObject.metadata.runId, knowledgeObject.nodes, selectedNodeId, setNodes]);

  if (knowledgeObject.nodes.length === 0) {
    return (
      <div className="flex h-full items-center justify-center bg-[#f8f4ea] p-8 text-sm font-bold text-[#626a5b]">
        Graph has no nodes in this Artifact.
      </div>
    );
  }

  return (
    <ReactFlow
      key={knowledgeObject.metadata.runId}
      nodes={nodes}
      edges={edges}
      fitView
      minZoom={0.25}
      maxZoom={1.7}
      nodesDraggable
      onNodesChange={onNodesChange}
      onNodeClick={(_, node) => onSelectNode(node.id)}
      onNodeDragStart={(_, node) => onSelectNode(node.id)}
      onNodeDragStop={handleNodeDragStop}
    >
      <Background color="#b8b1a2" gap={18} />
      <MiniMap nodeColor="#dfead7" maskColor="rgba(32, 37, 31, 0.08)" pannable zoomable />
      <Controls showInteractive={false} />
    </ReactFlow>
  );
}
