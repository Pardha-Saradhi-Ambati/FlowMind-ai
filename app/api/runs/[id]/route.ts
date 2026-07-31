import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json(
                { success: false, error: "Unauthorized. Please authenticate first." },
                { status: 401 }
            );
        }

        const { id } = await params;

        let run = null;
        try {
            const { data, error } = await supabase
                .from("workflow_runs")
                .select(`
                    id,
                    workflow_id,
                    user_id,
                    status,
                    started_at,
                    completed_at,
                    finished_at,
                    duration_ms,
                    logs,
                    result,
                    summary,
                    page_count,
                    word_count,
                    file_name,
                    drive_url,
                    drive_file_id,
                    drive_status,
                    email_status,
                    recipient,
                    subject,
                    sent_at,
                    provider_response,
                    error_message,
                    workflows (
                        name
                    )
                `)
                .eq("id", id)
                .maybeSingle();

            if (data && !error) {
                const w = Array.isArray(data.workflows) ? data.workflows[0] : data.workflows;
                run = {
                    ...data,
                    workflows: w ? { name: String(w.name || "Unnamed Workflow") } : null
                };
            }
        } catch (dbErr) {
            console.warn("[RunsDetailAPI] Supabase fetch failed, looking up fallback files.");
        }

        if (!run) {
            // Check fallback JSON!
            try {
                const { readFallbackRuns } = require("@/lib/workflows/runs-service");
                const localRuns = readFallbackRuns();
                const localRun = localRuns.find((r: any) => r.id === id);
                if (localRun) {
                    const resultObj = localRun.result || {};
                    let workflowName = "Generated Workflow";
                    try {
                        const { getWorkflowById } = require("@/lib/workflows/service");
                        const wf = await getWorkflowById(localRun.workflow_id);
                        if (wf) workflowName = wf.name;
                    } catch {}

                    run = {
                        id: localRun.id,
                        workflow_id: localRun.workflow_id,
                        user_id: localRun.user_id,
                        status: localRun.status,
                        started_at: localRun.started_at,
                        completed_at: localRun.completed_at,
                        finished_at: localRun.finished_at || localRun.completed_at || null,
                        duration_ms: localRun.duration_ms,
                        logs: localRun.logs,
                        result: localRun.result,
                        summary: localRun.summary || resultObj.aiSummary || resultObj.ai_summary || null,
                        page_count: localRun.page_count || resultObj.pdfPageCount || resultObj.page_count || null,
                        word_count: localRun.word_count || resultObj.pdfWordCount || resultObj.word_count || null,
                        file_name: localRun.file_name || resultObj.pdfName || resultObj.filename || null,
                        drive_url: localRun.drive_url || resultObj.driveUrl || resultObj.drive_url || null,
                        drive_file_id: localRun.drive_file_id || resultObj.driveFileId || null,
                        drive_status: localRun.drive_status || resultObj.driveStatus || null,
                        email_status: localRun.email_status || resultObj.emailStatus || null,
                        recipient: localRun.recipient || resultObj.recipient || null,
                        subject: localRun.subject || resultObj.subject || null,
                        sent_at: localRun.sent_at || null,
                        provider_response: localRun.provider_response || null,
                        error_message: localRun.error_message || (resultObj.error ? resultObj.error.message : null),
                        workflows: { name: workflowName }
                    };
                }
            } catch (fallbackErr) {
                console.error("[FallbackDB] Failed to load local execution detail:", fallbackErr);
            }
        }

        if (!run) {
            return NextResponse.json({ success: false, error: "Run record not found." }, { status: 404 });
        }

        // Verify ownership
        if (run.user_id !== user.id) {
            return NextResponse.json({ success: false, error: "Access denied." }, { status: 403 });
        }

        return NextResponse.json({
            success: true,
            run: run
        });
    } catch (err: any) {
        console.error("Unexpected error fetching run details:", err);
        return NextResponse.json({ success: false, error: err.message || String(err) }, { status: 500 });
    }
}
