import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentModule, type SessionRow } from "@/lib/mock";
import { PUBLIC_QUESTION_COLUMNS, type PublicQuestion } from "@/lib/types";
import MockRunner from "@/components/MockRunner";

export const dynamic = "force-dynamic";

export default async function MockSessionPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: session } = await supabase.from("mock_sessions").select("*").eq("id", params.id).maybeSingle();
  if (!session) notFound();
  if (session.status === "completed") redirect(`/mock/${params.id}/report`);

  const cur = await getCurrentModule(supabase, session as SessionRow);
  if (!cur) notFound();

  const { data } = await supabase.from("questions").select(PUBLIC_QUESTION_COLUMNS).in("id", cur.questionIds);
  const byId = new Map((data ?? []).map((q) => [q.id as string, q as unknown as PublicQuestion]));
  const questions = cur.questionIds.map((id) => byId.get(id)).filter(Boolean) as PublicQuestion[];
  if (!questions.length) notFound();

  return (
    <MockRunner
      key={session.stage}
      sessionId={session.id}
      stage={session.stage}
      section={cur.section}
      moduleNo={cur.moduleNo}
      questions={questions}
      secondsLeft={cur.secondsLeft}
    />
  );
}
