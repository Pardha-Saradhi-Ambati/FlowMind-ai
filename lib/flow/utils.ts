import { Node, Edge } from '@xyflow/react';

export interface FlowNodeData extends Record<string, unknown> {
  label: string;
  type: string;
  description: string;
  stepNumber: number;
}

/**
 * Parses dynamic workflow_json structures into React Flow compatible node and edge arrays.
 * Handles auto-positioning and auto-connections if layout metadata is missing.
 */
export function parseWorkflowJson(workflowJson: any): { nodes: Node<FlowNodeData>[]; edges: Edge[] } {
  if (!workflowJson) {
    return { nodes: [], edges: [] };
  }

  const nodes: Node<FlowNodeData>[] = [];
  const edges: Edge[] = [];

  const rawNodes = workflowJson.nodes || [];
  const rawEdges = workflowJson.edges || [];

  // 1. Generate node definitions with position calculations
  rawNodes.forEach((node: any, idx: number) => {
    // Calculate default coordinate offset (stacked vertically) if coordinates are not provided
    const position = node.position || { x: 100, y: idx * 150 + 50 };

    nodes.push({
      id: String(node.id || `node-${idx + 1}`),
      type: 'customNode',
      position,
      data: {
        label: String(node.label || 'Workflow Step'),
        type: String(node.type || 'action'),
        description: String(
          node.description || 
          node.configuration?.description || 
          node.configuration?.summary || 
          `Step configured for ${node.type || 'action'} process.`
        ),
        stepNumber: idx + 1
      }
    });
  });

  // 2. Map edges connecting the node flow path
  if (rawEdges.length > 0) {
    rawEdges.forEach((edge: any, idx: number) => {
      edges.push({
        id: String(edge.id || `edge-${idx}`),
        source: String(edge.source),
        target: String(edge.target),
        label: edge.label ? String(edge.label) : undefined,
        type: 'smoothstep',
        style: { stroke: '#475569', strokeWidth: 2 }, // Elegant slate border stroke matching dark theme
        animated: true
      });
    });
  } else {
    // Generate sequential pipeline flow links if no explicit edges exist
    for (let i = 0; i < nodes.length - 1; i++) {
      edges.push({
        id: `auto-edge-${i}`,
        source: nodes[i].id,
        target: nodes[i + 1].id,
        type: 'smoothstep',
        style: { stroke: '#475569', strokeWidth: 2 },
        animated: true
      });
    }
  }

  return { nodes, edges };
}
