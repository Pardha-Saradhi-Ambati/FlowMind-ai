import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { signOut } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";

export default async function WorkspacePage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#0b1120] text-white p-5">
            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center shadow-xl backdrop-blur-sm">
                <h1 className="text-3xl font-bold tracking-tight text-white">Welcome to FlowPilot AI</h1>
                <p className="mt-4 text-slate-400">Authentication Successful</p>
                {user.email && (
                    <p className="mt-2 text-sm text-slate-500">
                        Signed in as: <span className="font-semibold text-slate-300">{user.email}</span>
                    </p>
                )}
                <div className="mt-8">
                    <form action={signOut}>
                        <Button type="submit" variant="outline" className="w-full border-white/10 hover:bg-white/5 hover:text-white">
                            Sign Out
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}
