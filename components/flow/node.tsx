'use client'

import React, { useState } from 'react'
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
  LucideIcon,
  Trash2,
  Edit3,
  Check,
  Clock,
  AlertTriangle,
  HardDrive
} from 'lucide-react'

export function getIconForNodeType(type: string): LucideIcon {
  const t = type.toLowerCase();
  if (t.includes('upload') || t.includes('file') || t.includes('pdf')) return FileText;
  if (t.includes('extract') || t.includes('text') || t.includes('ocr') || t.includes('scan')) return ScanText;
  if (t.includes('ai') || t.includes('bot') || t.includes('gpt') || t.includes('llm') || t.includes('process') || t.includes('summary')) return Bot;
  if (t.includes('save') || t.includes('db') || t.includes('database') || t.includes('store') || t.includes('sheets') || t.includes('drive')) return HardDrive;
  if (t.includes('slack') || t.includes('alert') || t.includes('bell') || t.includes('notify') || t.includes('notification')) return BellRing;
  if (t.includes('webhook') || t.includes('trigger') || t.includes('zap')) return Zap;
  if (t.includes('http') || t.includes('api') || t.includes('web') || t.includes('client')) return Globe;
  if (t.includes('mail') || t.includes('email') || t.includes('message') || t.includes('gmail')) return Mail;
  if (t.includes('schedule') || t.includes('cron') || t.includes('monday') || t.includes('calendar') || t.includes('time')) return Calendar;
  if (t.includes('delay')) return Clock;
  if (t.includes('condition')) return AlertTriangle;
  return Layers;
}

export function FlowNode({ id, data }: NodeProps<Node<any>>) {
  const NodeIcon = getIconForNodeType(data.type);
  const [isEditing, setIsEditing] = useState(false);
  const [tempLabel, setTempLabel] = useState(data.label);

  const handleRenameSubmit = () => {
    setIsEditing(false);
    if (tempLabel.trim() && data.onRename) {
      data.onRename(id, tempLabel.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleRenameSubmit();
    }
  };

  return (
    <div className="relative group p-1 select-none">
      {/* Input Connection Handle */}
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-border !border-border !size-2.5 hover:!scale-125 transition-transform duration-200"
      />

      <div className="flex items-start gap-3">
        {/* Node Icon Container */}
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-card border border-border text-primary shadow-sm transition-transform duration-300 group-hover:scale-105">
          <NodeIcon className="size-4" />
        </span>

        {/* Node Content Card */}
        <div className="rounded-xl border border-border bg-card p-3.5 shadow-sm w-64 hover:border-primary/30 hover:shadow-md transition-all duration-300 text-left relative">
          
          {/* Delete Button */}
          {data.onDelete && (
            <button
              onClick={() => data.onDelete(id)}
              className="absolute top-2 right-2 p-1 rounded-md text-muted-foreground/60 hover:text-destructive hover:bg-destructive/10 transition-colors opacity-0 group-hover:opacity-100 duration-200"
              title="Delete node"
            >
              <Trash2 className="size-3" />
            </button>
          )}

          <div className="flex items-center justify-between gap-2 pr-5">
            {isEditing ? (
              <div className="flex items-center gap-1 w-full">
                <input
                  type="text"
                  value={tempLabel}
                  onChange={(e) => setTempLabel(e.target.value)}
                  onBlur={handleRenameSubmit}
                  onKeyDown={handleKeyDown}
                  autoFocus
                  className="bg-black/30 text-xs border border-primary px-1.5 py-0.5 rounded text-foreground outline-none w-full font-semibold"
                />
                <button onClick={handleRenameSubmit} className="text-success p-0.5 hover:bg-success/15 rounded">
                  <Check className="size-3" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1 max-w-[70%] group/label cursor-pointer" onDoubleClick={() => setIsEditing(true)}>
                <span className="text-xs font-bold text-foreground truncate">{data.label}</span>
                <Edit3 className="size-2.5 text-muted-foreground/45 opacity-0 group-hover/label:opacity-100 transition-opacity ml-1 shrink-0" />
              </div>
            )}
            {!isEditing && (
              <span className="text-[9px] text-muted-foreground font-semibold shrink-0 bg-muted/65 border border-border px-1.5 py-0.5 rounded">
                Step {data.stepNumber}
              </span>
            )}
          </div>
          {data.description && (
            <p className="mt-1.5 text-[10px] text-muted-foreground leading-relaxed line-clamp-2 pr-3">
              {data.description}
            </p>
          )}
        </div>
      </div>

      {/* Output Connection Handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-primary !border-primary !size-2.5 hover:!scale-125 transition-transform duration-200"
      />
    </div>
  )
}
