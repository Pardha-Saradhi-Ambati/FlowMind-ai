import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import RunsClient from "./runs-client";

export default async function RunsPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    return <RunsClient user={user} />;
}
