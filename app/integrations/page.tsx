import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import IntegrationsClient from "./integrations-client";
import { getIntegration } from "@/lib/integrations/service";

export default async function IntegrationsPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const driveIntegration = await getIntegration(user.id, "google-drive");

    return <IntegrationsClient user={user} initialDriveIntegration={driveIntegration} />;
}
