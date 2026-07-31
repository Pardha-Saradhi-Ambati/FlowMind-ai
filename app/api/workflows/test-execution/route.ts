import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { startWorkflowExecution } from "@/lib/execution/engine";
import path from "path";

export async function GET() {
    try {
        const supabase = await createClient();
        const { data: workflows, error: wfsError } = await supabase
            .from("workflows")
            .select("id, name, user_id")
            .limit(1);

        if (wfsError || !workflows || workflows.length === 0) {
            return NextResponse.json({
                success: false,
                message: "No workflows found in database.",
                error: wfsError
            });
        }

        const workflowId = workflows[0].id;
        const userId = workflows[0].user_id;

        // Use a test PDF if one exists
        const testPdfPath = path.join(process.cwd(), "test.pdf");

        console.log(`[TestExecution] Triggering execution for ${workflows[0].name} (${workflowId})`);
        
        const executionResult = await startWorkflowExecution(workflowId, userId, {
            path: testPdfPath,
            name: "test.pdf"
        });

        return NextResponse.json({
            success: true,
            workflowName: workflows[0].name,
            executionResult
        });
    } catch (err: any) {
        return NextResponse.json({
            success: false,
            error: err.message || String(err)
        }, { status: 500 });
    }
}
