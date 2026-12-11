import Link from "next/link";

// Required on every page (see brief): College Board non-affiliation notice.
export default function Disclaimer() {
  return (
    <footer className="mt-12 border-t border-slate-200 px-4 py-6 text-center text-xs text-slate-500">
      <p>SAT® is a trademark of College Board, which is not affiliated with this app.</p>
      <p className="mt-2 space-x-3">
        <Link href="/privacy" className="underline">Privacy</Link>
        <Link href="/terms" className="underline">Terms</Link>
      </p>
    </footer>
  );
}
