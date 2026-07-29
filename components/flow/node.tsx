'use client'

import React from 'react'
import { Handle, Position, NodeProps, Node } from '@xyflow/react'
import {
  FileText,
  ScanText,
  Bot,
  Save,
  BellRing,
  Zap,
  Globe,
  Mail,
  Calendar,
  Layers,
  LucideIcon
} from 'lucide-react'

// Custom data types
import { FlowNodeData } from '@/lib/flow/utils'

export function getIconForNodeType(type: string): LucideIcon {
  const t = type.toLowerCase();
  if (t.includes('upload') || t.includes('file') || t.includes('pdf')) return FileText;
  if (t.includes('extract') || t.includes('text') || t.includes('ocr') || t.includes('scan')) return ScanText;
  if (t.includes('ai') || t.includes('bot') || t.includes('gpt') || t.includes('llm') || t.includes('process')) return Bot;
  if (t.includes('save') || t.includes('db') || t.includes('database') || t.includes('store') || t.includes('sheets')) return Save;
  if (t.includes('notify') || t.includes('slack') || t.includes('alert') || t.includes('bell') || t.includes('notification')) return BellRing;
  if (t.includes('webhook') || t.includes('trigger') || t.includes('zap')) return Zap;
  if (t.includes('http') || t.includes('api') || t.includes('web') || t.includes('client')) return Globe;
  if (t.includes('mail') || t.includes('email') || t.includes('message')) return Mail;
  if (t.includes('schedule') || t.includes('cron') || t.includes('monday') || t.includes('calendar') || t.includes('time')) return Calendar;
  return Layers;
}

export function FlowNode({ data }: NodeProps<Node<FlowNodeData>>) {
  const NodeIcon = getIconForNodeType(data.type);

  return (
    <div className="relative group p-1 select-none">
      {/* Input Connection Handle */}
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-border !border-border !size-2 hover:!scale-125 transition-transform duration-200"
      />

      <div className="flex items-start gap-3">
        {/* Node Icon Container */}
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-card border border-border text-primary shadow-sm transition-transform duration-300 group-hover:scale-105">
          <NodeIcon className="size-4" />
        </span>

        {/* Node Content Card */}
        <div className="rounded-xl border border-border bg-card p-3.5 shadow-sm w-64 hover:border-primary/20 hover:shadow-md transition-all duration-300 text-left">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-foreground truncate">{data.label}</span>
            <span className="text-[9px] text-muted-foreground font-semibold shrink-0 bg-muted/65 border border-border px-1.5 py-0.5 rounded">
              Step {data.stepNumber}
            </span>
          </div>
          {data.description && (
            <p className="mt-1.5 text-[10px] text-muted-foreground leading-relaxed line-clamp-2">
              {data.description}
            </p>
          )}
        </div>
      </div>

      {/* Output Connection Handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-primary !border-primary !size-2 hover:!scale-125 transition-transform duration-200"
      />
    </div>
  )
}
