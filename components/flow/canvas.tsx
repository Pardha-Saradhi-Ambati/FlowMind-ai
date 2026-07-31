'use client'

import React, { useState, useEffect, useCallback } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { FlowNode } from './node'
import { parseWorkflowJson } from '@/lib/flow/utils'
import { Button } from '@/components/ui/button'
import { Save, Plus, Loader2 } from 'lucide-react'

// Custom node mapping registry
const nodeTypes = {
  customNode: FlowNode
}

interface FlowCanvasProps {
  workflowJson: any
  onSave?: (updatedJson: any) => Promise<void>
}

export function FlowCanvas({ workflowJson, onSave }: FlowCanvasProps) {
  const { nodes: initialNodes, edges: initialEdges } = parseWorkflowJson(workflowJson)
  
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [isSaving, setIsSaving] = useState(false)
  const [selectedTypeToAdd, setSelectedTypeToAdd] = useState('gmail')

  const handleDeleteNode = useCallback((nodeId: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
  }, [setNodes, setEdges]);

  const handleRenameNode = useCallback((nodeId: string, newLabel: string) => {
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === nodeId) {
          return {
            ...n,
            data: {
              ...n.data,
              label: newLabel
            }
          };
        }
        return n;
      })
    );
  }, [setNodes]);

  // Sync state whenever the parent workflow changes (e.g. user selects a different item)
  useEffect(() => {
    const { nodes: parsedNodes, edges: parsedEdges } = parseWorkflowJson(workflowJson)
    
    // Inject onDelete and onRename callbacks to node data
    const nodesWithCallbacks = parsedNodes.map((n) => ({
      ...n,
      data: {
        ...n.data,
        onDelete: handleDeleteNode,
        onRename: handleRenameNode
      }
    }));
    
    setNodes(nodesWithCallbacks)
    setEdges(parsedEdges)
  }, [workflowJson, setNodes, setEdges, handleDeleteNode, handleRenameNode])

  // Support creating new connections
  const onConnect = useCallback((connection: Connection) => {
    const newEdge: Edge = {
      id: `edge-${Date.now()}`,
      source: connection.source,
      target: connection.target,
      type: 'smoothstep',
      style: { stroke: '#475569', strokeWidth: 2 },
      animated: true
    };
    setEdges((eds) => addEdge(newEdge, eds));
  }, [setEdges]);

  const handleAddNode = () => {
    const id = `node-${Date.now()}`;
    const newNode = {
      id,
      type: 'customNode',
      position: { x: 150, y: nodes.length * 100 + 100 },
      data: {
        id,
        label: `${selectedTypeToAdd.toUpperCase()} Step`,
        type: selectedTypeToAdd,
        description: `Configured ${selectedTypeToAdd} action.`,
        stepNumber: nodes.length + 1,
        onDelete: handleDeleteNode,
        onRename: handleRenameNode
      }
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const handleSave = async () => {
    if (!onSave) return;
    setIsSaving(true);
    try {
      // Map React Flow nodes/edges back to the database workflow_json format
      const dbNodes = nodes.map((n) => ({
        id: n.id,
        type: n.data.type,
        label: n.data.label,
        position: n.position,
        configuration: {
          description: n.data.description
        }
      }));

      const dbEdges = edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label
      }));

      const updatedJson = {
        ...workflowJson,
        nodes: dbNodes,
        edges: dbEdges
      };

      await onSave(updatedJson);
    } catch (err) {
      console.error("Failed to save edited workflow:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full h-full relative flex flex-col select-none" style={{ background: '#0b1120' }}>
      
      {/* Interactive Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2 border-b border-border bg-card/65 backdrop-blur-md z-10 text-xs">
        <div className="flex items-center gap-2">
          <select
            value={selectedTypeToAdd}
            onChange={(e) => setSelectedTypeToAdd(e.target.value)}
            className="h-8 rounded-lg border border-border bg-muted px-2.5 text-xs text-foreground focus:outline-none focus:border-primary font-sans cursor-pointer"
          >
            <option value="trigger">Trigger</option>
            <option value="pdf-upload">PDF Upload</option>
            <option value="ai-summary">AI Summary</option>
            <option value="gmail">Gmail</option>
            <option value="google-drive">Google Drive</option>
            <option value="http">HTTP Request</option>
            <option value="webhook">Webhook</option>
            <option value="delay">Delay</option>
            <option value="condition">Condition</option>
            <option value="notification">Notification</option>
            <option value="storage">Storage</option>
          </select>
          <Button
            size="sm"
            onClick={handleAddNode}
            className="h-8 text-[11px] font-semibold bg-white/5 border border-white/10 hover:bg-white/10 text-slate-200 gap-1 font-sans"
          >
            <Plus className="size-3" /> Add Node
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {onSave && (
            <Button
              size="sm"
              disabled={isSaving}
              onClick={handleSave}
              className="h-8 text-[11px] font-semibold bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 font-sans shadow-sm"
            >
              {isSaving ? <Loader2 className="size-3 animate-spin" /> : <Save className="size-3" />}
              {isSaving ? "Saving..." : "Save Flow Changes"}
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 relative w-full h-[400px]">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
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
    </div>
  )
}
export default FlowCanvas
