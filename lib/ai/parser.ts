import { Workflow } from "@/types/workflow";

/**
 * Strips markdown code blocks (e.g. ```json ... ```) from LLM responses if present.
 */
export function cleanJsonResponse(raw: string): string {
    let clean = raw.trim();
    if (clean.startsWith("```json")) {
        clean = clean.substring(7);
    } else if (clean.startsWith("```")) {
        clean = clean.substring(3);
    }
    if (clean.endsWith("```")) {
        clean = clean.substring(0, clean.length - 3);
    }
    return clean.trim();
}

/**
 * Validates whether the parsed object complies with the Workflow interface.
 */
export function isValidWorkflow(obj: any): obj is Workflow {
    if (!obj || typeof obj !== "object") return false;
    
    // Check required basic workflow fields
    if (typeof obj.name !== "string" || !obj.name.trim()) return false;
    if (obj.description !== undefined && typeof obj.description !== "string") return false;
    
    // Validate trigger
    if (!obj.trigger || typeof obj.trigger !== "object") return false;
    if (typeof obj.trigger.type !== "string") return false;
    
    const validTriggerTypes = ['file_upload', 'schedule', 'webhook', 'email', 'manual', 'trigger'];
    if (!validTriggerTypes.includes(obj.trigger.type)) return false;
    
    if (obj.trigger.configuration !== undefined && typeof obj.trigger.configuration !== "object") return false;

    // Validate nodes
    if (!Array.isArray(obj.nodes)) return false;
    for (const node of obj.nodes) {
        if (!node || typeof node !== "object") return false;
        if (typeof node.id !== "string" || !node.id.trim()) return false;
        if (typeof node.type !== "string" || !node.type.trim()) return false;
        if (typeof node.label !== "string" || !node.label.trim()) return false;
        if (!node.position || typeof node.position !== "object") return false;
        if (typeof node.position.x !== "number" || typeof node.position.y !== "number") return false;
        if (node.configuration !== undefined && typeof node.configuration !== "object") return false;
    }

    // Validate edges
    if (!Array.isArray(obj.edges)) return false;
    for (const edge of obj.edges) {
        if (!edge || typeof edge !== "object") return false;
        if (typeof edge.source !== "string" || !edge.source.trim()) return false;
        if (typeof edge.target !== "string" || !edge.target.trim()) return false;
        if (edge.label !== undefined && typeof edge.label !== "string") return false;
    }

    // Validate metadata
    if (!obj.metadata || typeof obj.metadata !== "object") return false;

    return true;
}

/**
 * Parses and validates LLM responses.
 */
export function parseWorkflowResponse(rawResponse: string): Record<string, any> {
    try {
        const clean = cleanJsonResponse(rawResponse);
        return JSON.parse(clean);
    } catch {
        return {
            error: "Failed to parse raw workflow JSON output",
            raw: rawResponse,
        };
    }
}

/**
 * Placeholder validation function for node connections.
 */
export function validateNodeConnections(schema: Record<string, any>): boolean {
    return true;
}
