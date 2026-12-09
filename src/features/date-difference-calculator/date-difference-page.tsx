"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/design/icon";
import { JsonLd } from "@/components/seo/json-ld";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { tools } from "@/data/tools";
import {
  DEFAULT_WORKING_DAYS,
  addOrSubtractDate,
  calculateBusinessDays,
  calculateDateDifference,
  parseDateOnly,
  toIsoDate,
} from "@/lib/date/date-calculator";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";
import { DateDifferenceWorkspace } from "./date-difference-workspace";

const tool = tools.find((item) => item.slug === "date-difference-calculator")!;
const day = (value: string) => {
  const parsed = parseDateOnly(value);
  if (parsed.dayNumber === undefined) throw new Error(parsed.error);
  return parsed.dayNumber;
};
const difference = (start: string, end: string, inclusive = false) =>
  calculateDateDifference(day(start), day(end), inclusive);
const business = (
  start: string,
  end: string,
  inclusive = false,
  workingDays: ReadonlySet<number> = DEFAULT_WORKING_DAYS,
  holidays: string[] = [],
) =>
  calculateBusinessDays(
    day(start),
    day(end),
    inclusive,
    workingDays,
    holidays.map(day),
  );

const sevenDays = difference("2024-01-01", "2024-01-08");
const eightDays = difference("2024-01-01", "2024-01-09");
const leapSpan = difference("2024-02-28", "2024-03-01");
const commonSpan = difference("2023-02-28", "2023-03-01");
const monthEnd = difference("2024-01-31", "2024-02-29");
const leapAnniversary = difference("2024-02-29", "2025-02-28");
const defaultBusiness = business("2026-06-01", "2026-06-08");
const holidayBusiness = business(
  "2026-06-01",
  "2026-06-08",
  false,
  DEFAULT_WORKING_DAYS,
  ["2026-06-02"],
);
const customBusiness = business(
  "2026-06-07",
  "2026-06-14",
  false,
  new Set([0, 1, 2, 3, 4]),
);
const januaryMonth = addOrSubtractDate(day("2024-01-31"), "add", {
  years: 0,
  months: 1,
  weeks: 0,
  days: 0,
});
const subtractDays = addOrSubtractDate(day("2025-01-02"), "subtract", {
  years: 0,
  months: 0,
  weeks: 0,
  days: 3,
});

const examples = [
  [
    "Seven-day difference",
    "Jan 1–8, 2024; end excluded",
    `${sevenDays.totalDays} days (${sevenDays.weeks} complete week)`,
  ],
  [
    "Week plus remainder",
    "Jan 1–9, 2024; end excluded",
    `${eightDays.totalDays} days (${eightDays.weeks} week and ${eightDays.remainingDays} day)`,
  ],
  [
    "Inclusive counting",
    "Jan 1–8, 2024; both boundaries counted",
    `${difference("2024-01-01", "2024-01-08", true).totalDays} days`,
  ],
  [
    "Leap-year span",
    "Feb 28–Mar 1, 2024; end excluded",
    `${leapSpan.totalDays} days`,
  ],
  [
    "Common-year span",
    "Feb 28–Mar 1, 2023; end excluded",
    `${commonSpan.totalDays} day`,
  ],
  [
    "Month-end duration",
    "Jan 31–Feb 29, 2024; end excluded",
    `${monthEnd.totalDays} days and ${monthEnd.duration.totalMonths} complete calendar month`,
  ],
  [
    "Leap-day anniversary",
    "Feb 29, 2024–Feb 28, 2025; end excluded",
    `${leapAnniversary.totalDays} days and ${leapAnniversary.duration.years} complete calendar year`,
  ],
  [
    "Default business week",
    "Jun 1–8, 2026; Monday–Friday; end excluded",
    `${defaultBusiness.businessDays} business days`,
  ],
  [
    "One manual holiday",
    "Same range; Jun 2 excluded",
    `${holidayBusiness.businessDays} business days`,
  ],
  [
    "Custom working week",
    "Jun 7–14, 2026; Sunday–Thursday",
    `${customBusiness.businessDays} business days`,
  ],
  [
    "Add one calendar month",
    "Jan 31, 2024 + 1 month",
    toIsoDate(januaryMonth.result),
  ],
  [
    "Subtract across a year boundary",
    "Jan 2, 2025 − 3 days",
    toIsoDate(subtractDays.result),
  ],
] as const;

const features: Array<[IconName, string, string]> = [
  [
    "calendar",
    "Calendar-day differences",
    "Count calendar boundaries without converting dates to local timestamps.",
  ],
  [
    "list",
    "Weeks and calendar duration",
    "See complete weeks with remaining days, plus complete calendar months and years.",
  ],
  [
    "clock",
    "Custom business days",
    "Choose any working weekdays and manually exclude holidays that apply to your schedule.",
  ],
  [
    "plus",
    "Date arithmetic",
    "Add or subtract nonnegative whole years, months, weeks and days from a starting date.",
  ],
  [
    "check",
    "Inclusive counting",
    "Keep the end date excluded or count both boundary dates with one clearly labeled option.",
  ],
  [
    "shieldCheck",
    "Local, copyable results",
    "Calculate in browser memory, then copy either the result or its structured summary.",
  ],
];
const planned = [
  "Age Calculator",
  "Percentage Calculator",
  "Loan Calculator",
  "Discount Calculator",
  "BMI Calculator",
];

const faqs = [
  [
    "What is a date difference calculator?",
    "It measures the calendar distance between two dates. SpiffyTool reports total days, complete weeks, calendar months and years, and a combined years-months-days duration.",
  ],
  [
    "How do I calculate the number of days between two dates?",
    "Choose the start and end dates in Date Difference mode, decide whether to include the end date, and select Calculate Difference. The result shows the total counted calendar days.",
  ],
  [
    "How many weeks are between two dates?",
    "The calculator divides total days into complete seven-day periods and remaining days. For example, eight days is one complete week and one day; decimal weeks are not displayed.",
  ],
  [
    "How are calendar months between dates calculated?",
    "Complete months follow real calendar boundaries. If the target month is shorter, the calculation uses that month’s final valid day instead of treating every month as 30 days.",
  ],
  [
    "How do I calculate years between two dates?",
    "Complete years are derived from complete calendar months, with 12 months making one complete year. Years are not treated as fixed 365-day blocks.",
  ],
  [
    "What does Include End Date mean?",
    "The start date is already the first counted boundary. Turning on Include End Date counts the final date too, adding one calendar day to the range.",
  ],
  [
    "What happens when both dates are the same?",
    "The result is zero days when the end date is excluded and one day when Include End Date is enabled.",
  ],
  [
    "Can I calculate the difference when dates are reversed?",
    "Yes. The calculator returns a positive magnitude from the earlier date to the later date and displays a notice that the entered end date comes before the start date.",
  ],
  [
    "How many business days are between two dates?",
    "Switch to Business Days, enter the range, and calculate with the default Monday–Friday schedule or your own selected working weekdays.",
  ],
  [
    "Can I exclude weekends and holidays?",
    "Yes. Unselected weekdays are nonworking days, and you can manually add applicable holidays. There is no automatic country or regional holiday calendar.",
  ],
  [
    "How do I add or subtract days, weeks, months and years?",
    "Open Add / Subtract Dates, choose a starting date and operation, enter nonnegative whole-number duration values, and select Calculate Date.",
  ],
  [
    "How does the calculator handle leap years and month-end dates?",
    "It follows Gregorian leap-year rules. When a requested month or year has no matching day, such as one month after January 31, it uses the target month’s last valid day.",
  ],
  [
    "Are hours, minutes and seconds actual elapsed time?",
    "No. They are nominal conversions of counted days multiplied by 24, 1,440 and 86,400. They do not measure timezone-aware elapsed timestamps or daylight-saving clock changes.",
  ],
  [
    "What date range does the calculator support?",
    "It accepts ISO calendar dates from 0001-01-01 through 9999-12-31 and uses the proleptic Gregorian calendar throughout that range.",
  ],
  [
    "Is the date difference calculator free and private?",
    "It is free and requires no registration. Calculations use browser memory without uploading or saving entered dates, although SpiffyTool may separately store shared theme, favorite and recent-tool preferences.",
  ],
] as const;

export function DateDifferenceCalculatorPage() {
  const [openFaq, setOpenFaq] = useState(0);
  return (
    <ToolPageLayout
      tool={tool}
      icon="clock"
      heading="Free Online Date Difference Calculator"
      description="Calculate the calendar difference between two dates in days, weeks, months and years. Count business days using your own working schedule, exclude holidays, or add and subtract calendar dates. All calculations run locally in your browser."
    >
      <DateDifferenceWorkspace />

      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Calculate Days Between Two Dates</h2>
          </div>
          <div className="date-guide-grid">
            <article className="edu">
              <h3>Date Difference</h3>
              <ol>
                <li>
                  Choose a <strong>Start Date</strong> and{" "}
                  <strong>End Date</strong>.
                </li>
                <li>
                  Turn on <strong>Include End Date</strong> when both boundary
                  dates should count.
                </li>
                <li>
                  Select <strong>Calculate Difference</strong>.
                </li>
                <li>
                  Review the calendar duration and open{" "}
                  <strong>Additional Time Units</strong> if needed.
                </li>
                <li>
                  Use <strong>Copy Result</strong> or{" "}
                  <strong>Copy Summary</strong> to keep the output.
                </li>
              </ol>
            </article>
            <article className="edu">
              <h3>Add / Subtract Dates</h3>
              <ol>
                <li>
                  Choose <strong>Add / Subtract Dates</strong> and select a
                  starting date.
                </li>
                <li>
                  Choose <strong>Add</strong> or <strong>Subtract</strong>.
                </li>
                <li>Enter whole-number years, months, weeks or days.</li>
                <li>
                  Select <strong>Calculate Date</strong> and review any
                  month-end adjustment.
                </li>
              </ol>
            </article>
            <article className="edu">
              <h3>Business Days</h3>
              <ol>
                <li>
                  Choose <strong>Business Days</strong> and enter both dates.
                </li>
                <li>Select the weekdays in your working schedule.</li>
                <li>
                  Add holidays manually and choose the end-date convention.
                </li>
                <li>
                  Select <strong>Calculate Business Days</strong> to review the
                  breakdown.
                </li>
              </ol>
            </article>
          </div>
        </div>
      </section>

      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>Date Difference Calculator Features</h2>
          </div>
          <div className="fcg f3">
            {features.map(([icon, title, text]) => (
              <article className="tc" key={title}>
                <span className="cico">
                  <Icon name={icon} size={22} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Calculate Weeks, Months and Years Between Dates</h2>
            <h3>Complete weeks and remaining days</h3>
            <p>
              Seven counted calendar days make one complete week. The calculator
              uses the whole-number result of total days divided by seven, then
              reports the remainder. A range of eight days is therefore one week
              and one day. It does not display approximate decimal weeks.
            </p>
            <h3>Calendar months instead of 30-day blocks</h3>
            <p>
              Months follow calendar boundaries, whose lengths vary. Starting
              from January 31 and moving one month reaches the final valid day
              of February. The same clamping rule lets January 31 through
              February 29 count as one complete calendar month in a leap year.
            </p>
            <h3>Complete years and combined duration</h3>
            <p>
              Twelve complete calendar months make one complete year. A year is
              not forced to 365 days, so leap years retain their real length.
              The combined duration first finds complete calendar months and
              then reports the remaining days as years, months and days. A
              February 29 anniversary clamps to February 28 when the target year
              is not a leap year.
            </p>
          </div>
        </div>
      </section>

      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Business Days Calculator with Custom Holidays</h2>
            <p>
              The default schedule treats Monday through Friday as working days.
              You can instead select any combination of Sunday through Saturday,
              which is useful for regional workweeks, retail schedules or
              rotating operations. Every unselected weekday is treated as
              nonworking.
            </p>
            <p>
              Holidays are manual. Add the dates that apply to your organization
              and jurisdiction; the calculator does not load official calendars
              or observed-holiday rules. Duplicate dates count once, dates
              outside the counted range are ignored, and a holiday on an already
              nonworking weekday is not deducted again.
            </p>
            <p>
              The earlier boundary is included and the later boundary is
              excluded by default. Enable <strong>Include End Date</strong> when
              the later date should count too. If dates are entered in reverse,
              the calculation still runs from the earlier date to the later
              date. For example, June 1 through June 8, 2026 contains five
              Monday–Friday business days with the end excluded; manually
              excluding Tuesday, June 2 reduces the result to four.
            </p>
            <div className="callout">
              <Icon name="info" size={20} />
              <p>
                Enter every applicable holiday yourself. For legal, financial or
                contractual deadlines, confirm the governing inclusion and
                holiday rules independently.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Add or Subtract Days, Weeks, Months and Years</h2>
            <p>
              Date arithmetic accepts nonnegative whole numbers for all four
              calendar units. Years and months are combined and applied first;
              weeks and days follow as exact calendar-day offsets. This order
              matters when several units are entered together.
            </p>
            <p>
              Month and year arithmetic uses a last-valid-day convention. Adding
              one month to January 31, 2024 returns February 29. Adding one year
              to February 29, 2024 returns February 28, 2025. The operation does
              not treat months as 30 days or years as 365 days.
            </p>
            <p>
              Each field accepts an integer from 0 through 1,000,000, but the
              final date must remain between years 0001 and 9999. Negative and
              fractional values are rejected; choose the Subtract operation
              instead of entering a negative duration. This mode performs
              calendar arithmetic only and does not add or subtract business
              days.
            </p>
          </div>
        </div>
      </section>

      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>Date Calculation Examples</h2>
          </div>
          <div className="tblw">
            <table className="stbl">
              <thead>
                <tr>
                  <th>Example</th>
                  <th>Inputs and convention</th>
                  <th>Calculated result</th>
                </tr>
              </thead>
              <tbody>
                {examples.map(([name, input, output]) => (
                  <tr key={name}>
                    <td>{name}</td>
                    <td>{input}</td>
                    <td>
                      <code>{output}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="examples-note">
            These values are generated with the same calendar utilities used by
            the workspace, so the examples and interactive results share one
            calculation convention.
          </p>
        </div>
      </section>

      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Understanding Calendar Date Calculations</h2>
            <h3>Calendar dates, not timestamps</h3>
            <p>
              SpiffyTool assigns each valid date an integer day number. It does
              not turn your input into a local midnight timestamp, so
              daylight-saving transitions cannot change a calendar-day result.
              Reversed dates return the same positive magnitude with direction
              information, and inclusive counting counts both boundary dates.
            </p>
            <h3>Supported calendar and historical dates</h3>
            <p>
              The accepted range is <code>0001-01-01</code> through{" "}
              <code>9999-12-31</code>. Gregorian leap-year rules are applied
              proleptically across that entire range. Historical transitions
              from local Julian calendars to the Gregorian calendar are not
              modeled, so very old dates describe the Gregorian calendar
              convention rather than a location’s historical civil calendar.
            </p>
            <h3>Nominal hours, minutes and seconds</h3>
            <p>
              Additional time units multiply counted days by 24 hours, 1,440
              minutes and 86,400 seconds. These are nominal calendar-day
              conversions, not elapsed clock measurements. The calculator does
              not apply time zones, daylight-saving clock changes or leap
              seconds.
            </p>
            <h3>Validation and month-end behavior</h3>
            <p>
              Dates must use the browser’s ISO date value and must exist on the
              Gregorian calendar. Impossible dates are rejected instead of
              silently rolling into another month. When calendar-month
              arithmetic reaches a shorter month, the result clamps to that
              month’s final valid day.
            </p>
          </div>
        </div>
      </section>

      <section className="tool-section">
        <div className="wrap">
          <div className="related-heading">
            <div className="sh">
              <h2>Related Online Tools</h2>
            </div>
            <Link className="btn" href="/tools/category/calculators">
              View All Calculators
            </Link>
          </div>
          <p className="examples-note">
            The calculator directory is the current published destination for
            related tools. The specialized calculators below are planned and are
            not available as working routes.
          </p>
          <div className="fcg">
            {planned.map((name) => (
              <article className="tc" key={name}>
                <div className="top">
                  <span className="cico">
                    <Icon name="calc" />
                  </span>
                  <span className="soon">Coming Soon</span>
                </div>
                <h3>{name}</h3>
                <p>Additional calculator planned for a future release.</p>
                <span className="cat">Calculators</span>
                <span className="use unavailable">Coming Soon</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <JsonLd data={buildFaqPageSchema(faqs)} />
            <h2>Date Difference Calculator FAQs</h2>
          </div>
          <div className="faq">
            {faqs.map(([question, answer], index) => (
              <div
                className={`qi ${openFaq === index ? "open" : ""}`}
                key={question}
              >
                <button
                  aria-expanded={openFaq === index}
                  onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                >
                  {question}
                  <Icon name="plus" size={20} />
                </button>
                <p className="qa">{answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="tool-cta">
        <div className="wrap">
          <div className="cta">
            <span className="mono-d category-mono-left">123</span>
            <span className="mono-d category-mono-right">days</span>
            <h2>Explore More Calculators</h2>
            <p>
              Browse the published calculator collection for practical tools
              built around clearly documented inputs and results.
            </p>
            <Link className="btn w" href="/tools/category/calculators">
              Explore Calculators
            </Link>
            <Link className="sl" href="/tools">
              View All Tools
            </Link>
          </div>
        </div>
      </section>
    </ToolPageLayout>
  );
}
