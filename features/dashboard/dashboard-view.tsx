"use client";

import { useState } from "react";
import Link from "next/link";
import { Columns, RankedBars } from "@/components/charts/bars";
import { Donut, type Slice } from "@/components/charts/donut";
import { HeatGrid } from "@/components/charts/heat-grid";
import { STATE, URGENCY } from "@/components/charts/palette";
import { Key } from "@/components/charts/split-bar";
import { EmptyState } from "@/components/blocks/feedback";
import { List, ListRow } from "@/components/blocks/list";
import { Card, Page, PageHeader } from "@/components/blocks/page";
import { StatusTile } from "@/components/blocks/stats";
import { ArrowLink, DateText } from "@/components/blocks/text";
import { COMPLETED_BY_MONTH, TEAMS, THEMES, TODAY, VENDOR_REVIEWS, type VendorReview } from "@/data/vendor-reviews";
import { RiskStatus } from "@/features/vendor-reviews/status";
import { addDays, dueLabel, formatDayMonth, plural } from "@/lib/format";
import { cn } from "@/lib/utils";

const REVIEWS = "/vendor-reviews";
const reviewHref = (r: VendorReview) => `${REVIEWS}?focus=${r.id}`;

// Every figure below is counted from the records, so it always matches the page it opens.
const open = VENDOR_REVIEWS.filter((r) => r.status !== "Completed").sort((a, b) => a.dueOn.localeCompare(b.dueOn));
const overdue = open.filter((r) => r.dueOn < TODAY);
const dueSoon = open.filter((r) => r.dueOn >= TODAY && r.dueOn <= addDays(TODAY, 30));
const highRisk = open.filter((r) => r.risk === "High");
const waiting = open.filter((r) => r.status === "Waiting on vendor");
const findings = open.flatMap((r) => r.findings);
const highFindings = findings.filter((f) => f.severity === "High");

const groups = [
  { key: "late", label: "Overdue", color: URGENCY.late, items: overdue, empty: "Nothing overdue" },
  { key: "week", label: "Next 7 days", color: URGENCY.week, items: dueSoon.filter((r) => r.dueOn <= addDays(TODAY, 7)), empty: "Nothing due in the next 7 days" },
  { key: "month", label: "8 to 30 days", color: URGENCY.month, items: dueSoon.filter((r) => r.dueOn > addDays(TODAY, 7)), empty: "Nothing due in 8 to 30 days" },
  { key: "later", label: "Later", color: URGENCY.later, items: open.filter((r) => r.dueOn > addDays(TODAY, 30)), empty: "Nothing due after that" },
];
const slices: Slice[] = groups.map(({ key, label, color, items }) => ({ key, label, color, value: items.length }));

const themes = THEMES.map((label) => {
  const inTheme = findings.filter((f) => f.theme === label);
  const high = inTheme.filter((f) => f.severity === "High").length;
  return { label, href: REVIEWS, values: { high, other: inTheme.length - high } };
})
  .filter((t) => t.values.high + t.values.other > 0)
  .sort((a, b) => b.values.high + b.values.other - (a.values.high + a.values.other));

function heat(team: string, column: string) {
  const ofTeam = VENDOR_REVIEWS.filter((r) => r.team === team);
  const openOfTeam = ofTeam.filter((r) => r.status !== "Completed");
  if (column === "open") return openOfTeam.length;
  if (column === "high") return openOfTeam.filter((r) => r.risk === "High").length;
  if (column === "findings") return openOfTeam.reduce((n, r) => n + r.findings.length, 0);
  return ofTeam.length - openOfTeam.length;
}

export function DashboardView() {
  const [selected, setSelected] = useState(Math.max(0, groups.findIndex((g) => g.items.length > 0)));
  const group = groups[selected];

  return (
    <Page>
      <PageHeader title="Vendor overview" meta={<>As of <DateText iso={TODAY} className="text-gray-900" /></>} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatusTile
          href={REVIEWS}
          label="Due in 30 days"
          value={overdue.length + dueSoon.length}
          parts={[
            { label: "overdue", value: overdue.length, color: STATE.late },
            { label: "upcoming", value: dueSoon.length, color: STATE.soon },
          ]}
          line={
            <>
              <Key color={STATE.late} value={overdue.length} label="overdue" />
              <Key color={STATE.soon} value={dueSoon.length} label="upcoming" />
            </>
          }
        />
        <StatusTile href={REVIEWS} label="High-risk vendors" value={highRisk.length} of={open.length} parts={[{ label: "high risk", value: highRisk.length, color: STATE.strong }]} line={`of ${plural(open.length, "open review")}`} />
        <StatusTile href={REVIEWS} label="Waiting on vendor" value={waiting.length} of={open.length} parts={[{ label: "waiting", value: waiting.length, color: STATE.strong }]} line={`of ${plural(open.length, "open review")}`} />
        <StatusTile
          href={REVIEWS}
          label="Open findings"
          value={findings.length}
          parts={[
            { label: "high", value: highFindings.length, color: STATE.late },
            { label: "medium or low", value: findings.length - highFindings.length, color: STATE.quiet },
          ]}
          line={
            <>
              <Key color={STATE.late} value={highFindings.length} label="high" />
              <Key color={STATE.quiet} value={findings.length - highFindings.length} label="medium or low" />
            </>
          }
        />
      </div>

      {/* The one filled surface on the page. It answers the first question people open the dashboard with. */}
      <section className="grid grid-cols-1 overflow-hidden rounded-xl border border-gray-200 wide:grid-cols-[480px_minmax(0,1fr)]">
        <div className="flex flex-col gap-5 bg-blue-700 px-6 pt-5 pb-7">
          <div>
            <h2 className="text-sm font-medium text-white">What is due, and when</h2>
            <p className="mt-0.5 text-xs text-blue-200">Open reviews by due date. Select a slice.</p>
          </div>
          <div className="my-auto">
            <Donut label="Open reviews by due date" slices={slices} selected={selected} onSelect={setSelected} />
          </div>
        </div>
        <div className="flex min-w-0 flex-col">
          <div className="flex min-h-14 items-center justify-between gap-3 px-5">
            <h3 className="text-sm font-medium">
              {group.label}
              <span className="ml-2 text-xs font-normal text-gray-500">
                {group.items.length} of {plural(open.length, "review")}
              </span>
            </h3>
            <ArrowLink href={REVIEWS}>All reviews</ArrowLink>
          </div>
          <div className="max-h-90 flex-1 overflow-y-auto border-t border-gray-200">
            {group.items.length ? (
              <ul className="divide-y divide-gray-200">
                {group.items.map((r) => {
                  const late = r.dueOn < TODAY;
                  return (
                    <li key={r.id}>
                      <Link href={reviewHref(r)} className="grid grid-cols-[100px_minmax(0,1fr)] items-center gap-3 px-5 py-3 transition-colors hover:bg-gray-50 focus-visible:-outline-offset-2 sm:grid-cols-[100px_minmax(0,1fr)_120px]">
                        <span className={late ? "text-red-700" : undefined}>
                          <span className="block text-body font-medium tabular-nums">{formatDayMonth(r.dueOn)}</span>
                          <span className={cn("block text-xs", !late && "text-gray-500")}>{dueLabel(r.dueOn, TODAY)}</span>
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-body font-medium">{r.vendor}</span>
                          <span className="block truncate text-xs text-gray-500">{r.service}</span>
                        </span>
                        <span className="hidden min-w-0 text-xs sm:block">
                          <span className="block truncate text-gray-700">{r.owner ?? "Unassigned"}</span>
                          <span className="block truncate text-gray-500">{r.status}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState title={group.empty} />
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card title="Where attention sits" sub="Open work for each team, with completed reviews for context">
          <div className="overflow-x-auto p-4">
            <HeatGrid
              rows={TEAMS.map((t) => ({ id: t, label: t }))}
              value={heat}
              columns={[
                { key: "open", label: "Open", noun: "open reviews", href: REVIEWS },
                { key: "high", label: "High risk", noun: "high-risk vendors", href: REVIEWS },
                { key: "findings", label: "Findings", noun: "open findings", href: REVIEWS },
                { key: "done", label: "Completed", noun: "completed reviews", href: REVIEWS, context: true },
              ]}
            />
          </div>
        </Card>
        <Card title="What reviews keep finding" sub={`${plural(findings.length, "open finding")} by theme`} action={<ArrowLink href={REVIEWS}>All reviews</ArrowLink>}>
          <div className="px-5 py-4">
            <RankedBars
              noun="findings"
              series={[
                { key: "high", label: "High", color: STATE.strong },
                { key: "other", label: "Medium or low", color: STATE.light },
              ]}
              data={themes}
            />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card title="Reviews completed" sub="By month, July to November 2026">
          <div className="px-5 py-4">
            <Columns
              noun="reviews"
              series={[
                { key: "onTime", label: "On time", color: STATE.strong },
                { key: "late", label: "Late", color: STATE.light },
              ]}
              data={COMPLETED_BY_MONTH.map(({ label, onTime, late }) => ({ label, values: { onTime, late } }))}
            />
          </div>
        </Card>
        <Card title="High-risk vendors" action={<ArrowLink href={REVIEWS}>View all</ArrowLink>}>
          <List>
            {highRisk.slice(0, 4).map((r) => (
              <ListRow
                key={r.id}
                href={reviewHref(r)}
                title={r.vendor}
                sub={r.service}
                aside={
                  <>
                    <span className="w-20 shrink-0">
                      <RiskStatus risk={r.risk} />
                    </span>
                    <DateText iso={r.dueOn} className="shrink-0 text-gray-500" />
                  </>
                }
              />
            ))}
          </List>
        </Card>
      </div>
    </Page>
  );
}
