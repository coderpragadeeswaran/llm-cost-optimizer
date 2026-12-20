# Metrics

## North Star

Qualified savings found per week: the total monthly savings in reports that reach the results page and save more than 1,000 dollars a month.

Daily active users would be the wrong measure. Someone uses this tool a few times a year, when a bill surprises them or a new model comes out. What matters is whether each visit finds real money for someone big enough to need Meterline. This number goes up only when the tool reaches the right people and gives them a result worth acting on, and it leads straight to Meterline's calls. Savings from the Meterline discount alone are left out, so the number can't be inflated by the tool flattering itself.

## Three input metrics

1. Finished reports per week. People who get from the landing page to the results page. This is about reach and about whether the first screen is easy enough.
2. Share of reports from bills over 1,000 dollars a month. This says whether we reach companies at the right size or mostly hobby projects.
3. Report to booked call rate for reports saving over 1,000 dollars a month. This says whether the result is convincing enough to act on.

## What to instrument first

The funnel, as a handful of events with no personal data in them:

- landing page viewed
- one-sentence box used, and whether it worked, timed out or fell back to the form
- results shown, with the bill size band and the savings band
- assumption edited, and which one
- report saved, share link copied, report link opened by someone else
- call requested

The intake fallback rate comes first among these. If the AI box fails often, people drop before they see any value, and the spend cap hides that unless it is measured.

## What would make us change direction

If after four weeks under 5% of finished reports come from bills over 1,000 dollars a month, the tool is reaching the wrong people. Then the plan changes to direct outreach to funded AI startups instead of public launches.

If the right people come but fewer than 2% of their reports turn into a call, the report isn't convincing enough. Then the next work is on trust, for example a live spot-check that runs a real prompt on the current and the suggested model.
