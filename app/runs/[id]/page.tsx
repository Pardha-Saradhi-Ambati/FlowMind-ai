import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import RunDetailsClient from "./run-details-client";

export default async function RunDetailsPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { id } = await params;

    return <RunDetailsClient user={user} runId={id} />;
}
