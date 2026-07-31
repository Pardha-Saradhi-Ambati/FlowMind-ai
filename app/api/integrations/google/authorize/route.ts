import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { headers } from "next/headers";

export async function GET() {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json(
                { success: false, error: "Unauthorized. Please login to authorize integrations." },
                { status: 401 }
            );
        }

        const headersList = await headers();
        const host = headersList.get("host") || "localhost:3000";
        const protocol = headersList.get("x-forwarded-proto") || "http";
        const origin = `${protocol}://${host}`;

        const clientId = process.env.GOOGLE_CLIENT_ID;

        // If GOOGLE_CLIENT_ID is missing or has placeholder mock, redirect straight to mock callback
        if (!clientId || clientId.includes("mock") || clientId.trim() === "") {
            console.log("[Authorize] GOOGLE_CLIENT_ID is missing or mock. Triggering Simulated Integration flow.");
            return NextResponse.redirect(`${origin}/api/integrations/google/callback?code=mock_authorization_code`);
        }

        const redirectUri = `${origin}/api/integrations/google/callback`;
        const scope = "https://www.googleapis.com/auth/drive https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive.readonly";

        const googleOAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scope)}&access_type=offline&prompt=consent`;
        
        return NextResponse.redirect(googleOAuthUrl);
    } catch (error: any) {
        console.error("Failed to authorize Google Drive integration:", error);
        return NextResponse.json(
            { success: false, error: error.message || "An unexpected error occurred during authorization initialization." },
            { status: 500 }
        );
    }
}
