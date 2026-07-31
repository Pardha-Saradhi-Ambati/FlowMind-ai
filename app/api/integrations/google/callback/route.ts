import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { saveIntegration } from "@/lib/integrations/service";
import { headers } from "next/headers";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const code = searchParams.get("code");

        const headersList = await headers();
        const host = headersList.get("host") || "localhost:3000";
        const protocol = headersList.get("x-forwarded-proto") || "http";
        const origin = `${protocol}://${host}`;

        if (!code) {
            return NextResponse.redirect(`${origin}/integrations?error=no_authorization_code`);
        }

        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.redirect(`${origin}/login?error=Unauthorized`);
        }

        let accessToken = "";
        let refreshToken = "";
        let expiresAt = "";

        const state = searchParams.get("state") || "";
        const isGmail = state === "gmail" || state.startsWith("gmail");

        if (code === "mock_authorization_code") {
            // Simulated OAuth token response
            accessToken = isGmail 
                ? `mock_gmail_access_token_${Math.random().toString(36).substring(7)}`
                : `mock_drive_access_token_${Math.random().toString(36).substring(7)}`;
            refreshToken = isGmail
                ? `mock_gmail_refresh_token_${Math.random().toString(36).substring(7)}`
                : `mock_drive_refresh_token_${Math.random().toString(36).substring(7)}`;
            // Expires in 1 hour
            expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();
            console.log(`[Callback] Simulating ${isGmail ? 'Gmail' : 'Google Drive'} OAuth token exchange.`);
        } else {
            // Real OAuth token exchange
            const response = await fetch("https://oauth2.googleapis.com/token", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({
                    code,
                    client_id: process.env.GOOGLE_CLIENT_ID!,
                    client_secret: process.env.GOOGLE_CLIENT_SECRET!,
                    redirect_uri: `${origin}/api/integrations/google/callback`,
                    grant_type: "authorization_code",
                }),
            });

            if (!response.ok) {
                const errData = await response.json();
                console.error("[Callback] Google OAuth exchange failed:", errData);
                return NextResponse.redirect(`${origin}/integrations?error=oauth_exchange_failed`);
            }

            const data = await response.json();
            accessToken = data.access_token;
            refreshToken = data.refresh_token || "";
            
            const expiresIn = data.expires_in || 3600;
            expiresAt = new Date(Date.now() + expiresIn * 1000).toISOString();
        }

        // Save active integration to Database
        await saveIntegration({
            user_id: user.id,
            provider: isGmail ? "gmail" : "google-drive",
            access_token: accessToken,
            refresh_token: refreshToken || null,
            expires_at: expiresAt || null,
            connected: true
        });

        return NextResponse.redirect(`${origin}/integrations?connected=${isGmail ? 'gmail' : 'google-drive'}`);
    } catch (error: any) {
        console.error("Failed inside callback redirect handler:", error);
        return NextResponse.json(
            { success: false, error: error.message || "An unexpected error occurred during oauth callback handling." },
            { status: 500 }
        );
    }
}
