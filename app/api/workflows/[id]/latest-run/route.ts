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
                    error_message
                `)
                .eq("workflow_id", id)
                .order("started_at", { ascending: false })
                .limit(1)
                .maybeSingle();

            if (data && !error) {
                run = data;
            }
        } catch (dbErr) {
            console.warn("[LatestRunAPI] Supabase query failed, checking fallbacks.");
        }

        if (!run) {
            // Check fallback JSON!
            try {
                const { readFallbackRuns } = require("@/lib/workflows/runs-service");
                const localRuns = readFallbackRuns()
                    .filter((r: any) => r.workflow_id === id)
                    .sort((a: any, b: any) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime());
                if (localRuns.length > 0) {
                    const resultObj = localRuns[0].result || {};
                    run = {
                        id: localRuns[0].id,
                        workflow_id: localRuns[0].workflow_id,
                        user_id: localRuns[0].user_id,
                        status: localRuns[0].status,
                        started_at: localRuns[0].started_at,
                        completed_at: localRuns[0].completed_at,
                        finished_at: localRuns[0].finished_at || localRuns[0].completed_at || null,
                        duration_ms: localRuns[0].duration_ms,
                        logs: localRuns[0].logs,
                        result: localRuns[0].result,
                        summary: localRuns[0].summary || resultObj.aiSummary || resultObj.ai_summary || null,
                        page_count: localRuns[0].page_count || resultObj.pdfPageCount || resultObj.page_count || null,
                        word_count: localRuns[0].word_count || resultObj.pdfWordCount || resultObj.word_count || null,
                        file_name: localRuns[0].file_name || resultObj.pdfName || resultObj.filename || null,
                        drive_url: localRuns[0].drive_url || resultObj.driveUrl || resultObj.drive_url || null,
                        drive_file_id: localRuns[0].drive_file_id || resultObj.driveFileId || null,
                        drive_status: localRuns[0].drive_status || resultObj.driveStatus || null,
                        email_status: localRuns[0].email_status || resultObj.emailStatus || null,
                        recipient: localRuns[0].recipient || resultObj.recipient || null,
                        subject: localRuns[0].subject || resultObj.subject || null,
                        sent_at: localRuns[0].sent_at || null,
                        provider_response: localRuns[0].provider_response || null,
                        error_message: localRuns[0].error_message || (resultObj.error ? resultObj.error.message : null)
                    };
                }
            } catch (fallbackErr) {
                console.error("[FallbackDB] Failed to load latest local run:", fallbackErr);
            }
        }

        return NextResponse.json({
            success: true,
            run: run || null
        });
    } catch (err: any) {
        console.error("Unexpected error fetching latest run:", err);
        return NextResponse.json({ success: false, error: err.message || String(err) }, { status: 500 });
    }
}
