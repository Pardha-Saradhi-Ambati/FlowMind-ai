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
