import Link from "next/link";

export default function ReportNotFound() {
  return (
    <div className="space-y-3">
      <h2 className="font-serif text-2xl">This report doesn&apos;t exist</h2>
      <p className="text-ink-soft">The link may be mistyped, or the report was removed.</p>
      <Link href="/" className="underline underline-offset-2">
        Re-price your own bill
      </Link>
    </div>
  );
}
