'use client'

import React, { useEffect } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { FlowNode } from './node'
import { parseWorkflowJson } from '@/lib/flow/utils'

// Custom node mapping registry
const nodeTypes = {
  customNode: FlowNode
}

interface FlowCanvasProps {
  workflowJson: any
}

export function FlowCanvas({ workflowJson }: FlowCanvasProps) {
  const { nodes: initialNodes, edges: initialEdges } = parseWorkflowJson(workflowJson)
  
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

  // Sync state whenever the parent workflow changes (e.g. user selects a different item)
  useEffect(() => {
    const { nodes: parsedNodes, edges: parsedEdges } = parseWorkflowJson(workflowJson)
    setNodes(parsedNodes)
    setEdges(parsedEdges)
  }, [workflowJson, setNodes, setEdges])

  return (
    <div className="w-full h-full select-none" style={{ background: '#0b1120' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.2}
        maxZoom={1.5}
        defaultMarkerColor="#2563eb"
      >
        {/* Subtle grid background suited for dark theme dashboard */}
        <Background color="#334155" gap={20} size={1} />
        
        {/* React Flow controls with dark theme styling override classes */}
        <Controls className="!bg-card !border-border !rounded-xl !shadow-sm text-foreground [&_button]:!border-border [&_path]:fill-foreground" />
        
        {/* Minified view overlay */}
        <MiniMap 
          className="!bg-card !border-border !rounded-xl !shadow-sm hidden sm:block" 
          nodeColor="rgba(37, 99, 235, 0.4)" 
          maskColor="rgba(15, 23, 42, 0.7)"
          nodeStrokeColor="#2563eb"
          nodeBorderRadius={8}
        />
      </ReactFlow>
    </div>
  )
}
export default FlowCanvas
