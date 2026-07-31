import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
    try {
        const supabase = await createClient();

        // Fetch one workflow to get a valid workflow_id
        const { data: workflows, error: wfsError } = await supabase
            .from("workflows")
            .select("id, name, user_id")
            .limit(1);

        if (wfsError) {
            return NextResponse.json({
                success: false,
                message: "Failed to fetch workflows",
                wfsError
            });
        }

        if (!workflows || workflows.length === 0) {
            return NextResponse.json({
                success: false,
                message: "No workflows found in database."
            });
        }

        const workflowId = workflows[0].id;
        const userId = workflows[0].user_id;
        console.log(`[TestRoute] Selected workflow ${workflows[0].name} (${workflowId}) for insert test.`);

        // Attempt insert
        const testPayload = {
            workflow_id: workflowId,
            user_id: userId,
            status: 'completed',
            started_at: new Date().toISOString(),
            completed_at: new Date().toISOString(),
            duration_ms: 1200,
            logs: ["Test log 1", "Test log 2"],
            result: {
                pdfName: "test-document.pdf",
                filename: "test-document.pdf",
                pdfPageCount: 5,
                page_count: 5,
                pdfWordCount: 1500,
                word_count: 1500,
                aiSummary: "This is a test summary content.",
                ai_summary: "This is a test summary content."
            }
        };

        const { data: insertedData, error: insertError } = await supabase
            .from("workflow_runs")
            .insert(testPayload)
            .select()
            .single();

        return NextResponse.json({
            success: !insertError,
            user_id: userId,
            workflow_id: workflowId,
            insertedData,
            insertError
        });
    } catch (err: any) {
        return NextResponse.json({
            success: false,
            error: err.message || String(err)
        }, { status: 500 });
    }
}
