import { NextResponse } from "next/server";
import { generateWorkflow } from "@/lib/ai/provider";
import { createClient } from "@/lib/supabase/server";
import { saveWorkflow } from "@/lib/workflows/service";

export async function POST(request: Request) {
    try {
        // Authenticate the user using the existing server client
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();
        console.log("========== AUTH DEBUG ==========");
        console.log("User:", user);
        console.log("User ID:", user?.id);
        console.log("================================");

        if (!user) {
            return NextResponse.json(
                { success: false, error: "Unauthorized. Please login to generate workflows." },
                { status: 401 }
            );
        }

        const body = await request.json().catch(() => ({}));
        const { prompt } = body;

        if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
            return NextResponse.json(
                { success: false, error: "Missing or invalid parameter: 'prompt' must be a non-empty string." },
                { status: 400 }
            );
        }

        let workflow;
        try {
            workflow = await generateWorkflow(prompt);
        } catch (genError: any) {
            console.error("AI Workflow Generation Error:", genError);
            return NextResponse.json(
                { success: false, error: "Invalid workflow generated." },
                { status: 400 }
            );
        }

        // Save the successfully generated workflow to Supabase
        try {
            console.log("========== BEFORE SAVE ==========");
            console.log("Auth User ID:", user.id);

            const { data: authData, error: authError } = await supabase.auth.getUser();

            console.log("Auth check:", authData.user);
            console.log("Auth error:", authError);
            console.log("Workflow Name:", workflow.name);
            console.log("Workflow Description:", workflow.description);
            console.log("Workflow JSON:", workflow);
            console.log("================================");

            const savedRecord = await saveWorkflow(
                user.id,
                workflow.name,
                workflow.description || null,
                prompt,
                workflow,
                "active"
            );

            return NextResponse.json({
                success: true,
                workflowId: savedRecord.id,
                workflow,
            });
        } catch (dbError) {
            console.error("========== DATABASE ERROR ==========");
            console.error(dbError);
            if (dbError instanceof Error) {
                console.error("Message:", dbError.message);
                console.error("Stack:", dbError.stack);
            }
            console.error("====================================");
            return NextResponse.json(
                { success: false, error: "Unable to save workflow." },
                { status: 500 }
            );
        }
    } catch (error: any) {
        console.error("Unexpected route error:", error);
        return NextResponse.json(
            { success: false, error: error.message || "An unexpected error occurred during AI generation." },
            { status: 500 }
        );
    }
}

export async function GET() {
    return NextResponse.json(
        { success: false, error: "Method Not Allowed. Use POST endpoint to trigger AI generation." },
        { status: 405 }
    );
}
