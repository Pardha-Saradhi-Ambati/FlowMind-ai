import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getUserWorkflows } from "@/lib/workflows/service";

export async function GET() {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json(
                { success: false, error: "Unauthorized. Please authenticate first." },
                { status: 401 }
            );
        }

        const workflows = await getUserWorkflows(user.id);

        return NextResponse.json({
            success: true,
            workflows,
        });
    } catch (error: any) {
        console.error("Failed to retrieve user workflows:", error);
        return NextResponse.json(
            { success: false, error: error.message || "An unexpected error occurred while listing workflows." },
            { status: 500 }
        );
    }
}
