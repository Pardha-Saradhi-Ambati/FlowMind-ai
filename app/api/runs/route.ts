import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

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

        const { getRuns } = require("@/lib/workflows/runs-service");
        const runs = await getRuns(user.id);

        return NextResponse.json({
            success: true,
            runs: runs || []
        });
    } catch (err: any) {
        console.error("Unexpected error fetching runs:", err);
        return NextResponse.json({ success: false, error: err.message || String(err) }, { status: 500 });
    }
}
