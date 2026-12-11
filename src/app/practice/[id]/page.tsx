import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PUBLIC_QUESTION_COLUMNS, type PublicQuestion } from "@/lib/types";
import QuestionView from "@/components/QuestionView";

export default async function QuestionPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data } = await supabase.from("questions").select(PUBLIC_QUESTION_COLUMNS).eq("id", params.id).maybeSingle();
  if (!data) notFound();
  const question = data as unknown as PublicQuestion;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/practice" className="text-sm text-brand underline">← Back to question bank</Link>
      <QuestionView question={question} />
    </main>
  );
}
