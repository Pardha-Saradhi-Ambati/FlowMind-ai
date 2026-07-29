import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { disconnectIntegration } from "@/lib/integrations/service";

export async function POST() {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json(
                { success: false, error: "Unauthorized. Please authenticate first." },
                { status: 401 }
            );
        }

        const success = await disconnectIntegration(user.id, "google-drive");

        if (!success) {
            return NextResponse.json(
                { success: false, error: "Unable to disconnect Google Drive integration." },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Google Drive integration disconnected successfully."
        });
    } catch (error: any) {
        console.error("Disconnect endpoint failed:", error);
        return NextResponse.json(
            { success: false, error: error.message || "An unexpected error occurred during disconnection." },
            { status: 500 }
        );
    }
}
