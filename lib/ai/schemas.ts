/**
 * Workflow blueprint validation schemas.
 * Standardizes trigger, node, and connection schemas for workflow generation.
 */
export const WORKFLOW_BLUEPRINT_SCHEMA = {
    $schema: "http://json-schema.org/draft-07/schema#",
    title: "WorkflowBlueprint",
    type: "object",
    properties: {
        name: { type: "string" },
        trigger: { type: "string" },
        nodes: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    label: { type: "string" },
                    icon: { type: "string" },
                    description: { type: "string" },
                },
                required: ["label", "icon"],
            },
        },
    },
    required: ["name", "trigger", "nodes"],
};
