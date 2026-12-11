import { createClient } from "@/lib/supabase/server";
import SettingsForm from "@/components/SettingsForm";

export const metadata = { title: "Settings | SatGuide" };

export default async function SettingsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: p } = await supabase
    .from("profiles").select("full_name,target_score,test_date,time_zone,marketing_opt_in").eq("id", user!.id).single();

  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <h1 className="text-2xl font-bold">Settings</h1>
      <p className="mt-1 text-sm text-slate-600">Your target score and test date power your study plan.</p>
      <SettingsForm
        userId={user!.id}
        initial={{
          fullName: p?.full_name ?? "",
          targetScore: p?.target_score ? String(p.target_score) : "",
          testDate: p?.test_date ?? "",
          timeZone: p?.time_zone ?? "",
          marketingOptIn: !!p?.marketing_opt_in,
        }}
      />
    </main>
  );
}
