'use server'

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

export async function signInWithGoogle() {
    const supabase = await createClient();
    const headersList = await headers();
    const host = headersList.get("host") || "localhost:3000";
    const protocol = headersList.get("x-forwarded-proto") || "http";
    const origin = headersList.get("origin") || `${protocol}://${host}`;

    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
            redirectTo: `${origin}/auth/callback`,
        },
    });

    if (error) {
        redirect(`/login?error=${encodeURIComponent(error.message)}`);
    }

    if (data?.url) {
        redirect(data.url);
    }
}

export async function signInWithGithub() {
    const supabase = await createClient();
    const headersList = await headers();
    const host = headersList.get("host") || "localhost:3000";
    const protocol = headersList.get("x-forwarded-proto") || "http";
    const origin = headersList.get("origin") || `${protocol}://${host}`;

    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "github",
        options: {
            redirectTo: `${origin}/auth/callback`,
        },
    });

    if (error) {
        redirect(`/login?error=${encodeURIComponent(error.message)}`);
    }

    if (data?.url) {
        redirect(data.url);
    }
}

export async function signInWithEmail(email: string, password: string) {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
        return { success: false, error: error.message };
    }
    return { success: true };
}

export async function signUpWithEmail(email: string, password: string) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
        return { success: false, error: error.message };
    }
    return { success: true, session: data.session };
}

export async function signOut() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login");
}
