import { usd } from "@/lib/results/money";

export interface ReportEmail {
  to: string;
  reportUrl: string;
  currentMonthly: number;
  optimisedMonthly: number;
}

export function reportEmailText({ reportUrl, currentMonthly, optimisedMonthly }: ReportEmail): string {
  return [
    "Here is your re-priced LLM bill.",
    "",
    `Now: ${usd(currentMonthly)} a month`,
    `After the changes: ${usd(optimisedMonthly)} a month`,
    "",
    `Open the full report: ${reportUrl}`,
    "",
    "Anyone with this link can see the models, volumes and savings. Your email is not on it.",
  ].join("\n");
}

/**
 * Sends the report link through Resend's HTTP API. Returns false instead of
 * throwing, so a failed email never loses the saved report.
 */
export async function sendReportEmail(email: ReportEmail, apiKey: string, from: string): Promise<boolean> {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [email.to],
        subject: "Your re-priced LLM bill",
        text: reportEmailText(email),
      }),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok;
  } catch {
    return false;
  }
}
