import { createClient } from "@/lib/supabase/server";
import TutorForm from "@/components/TutorForm";

export const metadata = { title: "Book a Tutor | SatGuide" };

const INTEREST: Record<string, string> = { group: "a group class", course: "a course", one_to_one: "one-to-one tutoring" };

export default async function TutorPage({ searchParams }: { searchParams: { session?: string; interest?: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles").select("full_name,email,target_score,test_date,time_zone").eq("id", user!.id).single();

  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <h1 className="text-2xl font-bold">Book a Tutor</h1>
      <p className="mt-1 text-sm text-slate-600">
        Tell us about your goal. We will match you with a one-to-one tutor from{" "}
        <a className="text-brand underline" href="https://managedtutors.com" target="_blank" rel="noreferrer">Managed Tutors</a> or{" "}
        <a className="text-brand underline" href="https://afterbellacademy.com" target="_blank" rel="noreferrer">Afterbell Academy</a>.
      </p>
      <TutorForm
        sessionId={searchParams.session}
        defaults={{
          name: profile?.full_name ?? "",
          email: profile?.email ?? user!.email ?? "",
          targetScore: profile?.target_score ? String(profile.target_score) : "",
          testDate: profile?.test_date ?? "",
          timeZone: profile?.time_zone ?? "",
          notes: INTEREST[searchParams.interest ?? ""] ? `I am interested in ${INTEREST[searchParams.interest ?? ""]}.` : "",
        }}
      />
    </main>
  );
}
