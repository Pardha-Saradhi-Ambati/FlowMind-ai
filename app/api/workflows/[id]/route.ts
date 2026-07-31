import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getWorkflowById } from "@/lib/workflows/service";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json(
                { success: false, error: "Unauthorized. Please authenticate first." },
                { status: 401 }
            );
        }

        const workflow = await getWorkflowById(id);

        if (!workflow) {
            return NextResponse.json(
                { success: false, error: "Workflow not found." },
                { status: 404 }
            );
        }

        // Verify ownership
        if (workflow.user_id !== user.id) {
            return NextResponse.json(
                { success: false, error: "Access denied." },
                { status: 403 }
            );
        }

        return NextResponse.json({
            success: true,
            workflow,
        });
    } catch (error: any) {
        console.error(`Failed to retrieve workflow detail for ID:`, error);
        return NextResponse.json(
            { success: false, error: error.message || "An unexpected error occurred while fetching workflow details." },
            { status: 500 }
        );
    }
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json(
                { success: false, error: "Unauthorized. Please authenticate first." },
                { status: 401 }
            );
        }

        const workflow = await getWorkflowById(id);

        if (!workflow) {
            return NextResponse.json(
                { success: false, error: "Workflow not found." },
                { status: 404 }
            );
        }

        // Verify ownership
        if (workflow.user_id !== user.id) {
            return NextResponse.json(
                { success: false, error: "Access denied." },
                { status: 403 }
            );
        }

        const body = await request.json().catch(() => ({}));
        const { name, description, status, workflow_json } = body;

        const { updateWorkflow } = require("@/lib/workflows/service");
        const updated = await updateWorkflow(id, {
            name: name || undefined,
            description: description !== undefined ? description : undefined,
            status: status || undefined,
            workflow_json: workflow_json || undefined
        });

        return NextResponse.json({
            success: true,
            workflow: updated
        });
    } catch (error: any) {
        console.error(`Failed to update workflow ID ${id}:`, error);
        return NextResponse.json(
            { success: false, error: error.message || "An unexpected error occurred while updating workflow." },
            { status: 500 }
        );
    }
}
