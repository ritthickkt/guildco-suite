import { UploadForm } from "@/components/upload-form";
import { PageHeader } from "@/components/ui";

export default function UploadPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <PageHeader title="Upload statements">
        Drop in a CommBank transaction summary (PDF) or CSV exports, one per account. Overlapping date ranges
        are fine, because transactions already stored are skipped.
      </PageHeader>
      <UploadForm />
      <details className="group rounded-2xl border border-line bg-surface px-5 py-4 text-[14px] leading-relaxed text-ink-2 sm:px-6">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg font-bold text-ink [&::-webkit-details-marker]:hidden">
          How to export from CommBank
          <svg viewBox="0 0 16 16" aria-hidden className="h-4 w-4 text-ink-3 transition-transform duration-300 ease-out-expo group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4.5 6.5 8 10l3.5-3.5" />
          </svg>
        </summary>
        <ol className="mt-4 list-decimal space-y-2 pl-5 marker:text-ink-3">
          <li>
            In the CommBank app or NetBank, open an account and get a <b className="text-ink">transaction summary</b> PDF
            for last month. Or, in NetBank in a browser, choose <b className="text-ink">Export</b> and the{" "}
            <b className="text-ink">CSV</b> format.
          </li>
          <li>Pick the whole of last month as the date range.</li>
          <li>Repeat for each account you spend from, then upload all the files here.</li>
        </ol>
        <p className="mt-4">
          Once last month’s statement is in, the receipt email goes out the next morning automatically. You can
          also send it straight away from the Receipt page.
        </p>
      </details>
    </div>
  );
}
