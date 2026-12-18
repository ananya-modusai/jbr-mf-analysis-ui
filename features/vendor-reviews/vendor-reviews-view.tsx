"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { DataTable, TitleCell, type Column } from "@/components/blocks/data-table";
import { useToast } from "@/components/blocks/feedback";
import { FilterBar, FilterSelect, SearchInput } from "@/components/blocks/filters";
import { Page, PageHeader } from "@/components/blocks/page";
import { StatStrip } from "@/components/blocks/stats";
import { Segmented, Tabs } from "@/components/blocks/tabs";
import { DateText, Person } from "@/components/blocks/text";
import { Button } from "@/components/ui/button";
import { TEAMS, TODAY, VENDOR_REVIEWS, type VendorReview } from "@/data/vendor-reviews";
import { NewReviewDialog } from "@/features/vendor-reviews/new-review-dialog";
import { ReviewPanel } from "@/features/vendor-reviews/review-panel";
import { ReviewStatusText, RiskStatus } from "@/features/vendor-reviews/status";
import { addDays, dueLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

type View = "open" | "completed";
type Due = "all" | "overdue" | "soon";

const isDone = (r: VendorReview) => r.status === "Completed";
const isOverdue = (r: VendorReview) => !isDone(r) && r.dueOn < TODAY;
const isSoon = (r: VendorReview) => !isDone(r) && r.dueOn >= TODAY && r.dueOn <= addDays(TODAY, 7);

export function VendorReviewsView({ focusId }: { focusId?: string }) {
  const toast = useToast();
  const [reviews, setReviews] = useState(VENDOR_REVIEWS);
  const [view, setView] = useState<View>(VENDOR_REVIEWS.some((r) => r.id === focusId && isDone(r)) ? "completed" : "open");
  const [due, setDue] = useState<Due>("all");
  const [team, setTeam] = useState<string>();
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(focusId);
  const [creating, setCreating] = useState(false);

  const open = reviews.filter((r) => !isDone(r));
  const q = query.trim().toLowerCase();
  const matching = reviews.filter((r) => (view === "completed") === isDone(r) && (!team || r.team === team) && (!q || `${r.vendor} ${r.service} ${r.owner ?? ""}`.toLowerCase().includes(q)));
  const rows = matching.filter((r) => view === "completed" || due === "all" || (due === "overdue" ? isOverdue(r) : isSoon(r)));

  const reset = () => {
    setDue("all");
    setTeam(undefined);
    setQuery("");
  };

  const update = (id: string, change: Partial<VendorReview>, message: string) => {
    const before = reviews;
    setReviews(reviews.map((r) => (r.id === id ? { ...r, ...change } : r)));
    toast(message, () => setReviews(before));
  };

  const columns: Column<VendorReview>[] = [
    { key: "vendor", header: "Vendor", sortBy: (r) => r.vendor, cell: (r) => <TitleCell title={r.vendor} sub={r.service} onOpen={() => setOpenId(r.id)} /> },
    { key: "risk", header: "Risk", width: "104px", sortBy: (r) => ["High", "Medium", "Low"].indexOf(r.risk), cell: (r) => <RiskStatus risk={r.risk} /> },
    { key: "status", header: "Status", width: "160px", sortBy: (r) => r.status, cell: (r) => <ReviewStatusText status={r.status} /> },
    { key: "team", header: "Team", width: "120px", sortBy: (r) => r.team, cell: (r) => <span className="text-gray-700">{r.team}</span> },
    { key: "owner", header: "Owner", width: "160px", sortBy: (r) => r.owner ?? "", cell: (r) => <Person name={r.owner} /> },
    { key: "findings", header: "Findings", width: "96px", align: "right", sortBy: (r) => r.findings.length, cell: (r) => r.findings.length },
    {
      key: "due",
      header: "Due",
      width: "136px",
      sortBy: (r) => r.dueOn,
      cell: (r) => (
        <div className={cn(isOverdue(r) && "text-red-700")}>
          <DateText iso={r.dueOn} />
          {!isDone(r) && <div className={cn(!isOverdue(r) && "text-gray-500")}>{dueLabel(r.dueOn, TODAY)}</div>}
        </div>
      ),
    },
  ];

  return (
    <Page
      tabs={
        <Tabs
          label="Reviews"
          value={view}
          onChange={(v) => {
            setView(v);
            setOpenId(undefined);
          }}
          items={[
            { value: "open", label: "Open", count: open.length },
            { value: "completed", label: "Completed", count: reviews.length - open.length },
          ]}
        />
      }
    >
      <PageHeader
        title="Vendor reviews"
        actions={
          <Button variant="primary" onClick={() => setCreating(true)}>
            <Plus /> New review
          </Button>
        }
      />

      {view === "open" && (
        <StatStrip
          items={[
            { label: "Open reviews", value: open.length },
            { label: "Overdue", value: open.filter(isOverdue).length },
            { label: "High risk", value: open.filter((r) => r.risk === "High").length },
            { label: "No owner", value: open.filter((r) => !r.owner).length },
          ]}
        />
      )}

      <div className="flex flex-col gap-3">
        <FilterBar onReset={due !== "all" || team || query ? reset : undefined}>
          {view === "open" && (
            <Segmented
              label="Due"
              value={due}
              onChange={setDue}
              items={[
                { value: "all", label: "All", count: matching.length },
                { value: "overdue", label: "Overdue", count: matching.filter(isOverdue).length },
                { value: "soon", label: "Next 7 days", count: matching.filter(isSoon).length },
              ]}
            />
          )}
          <FilterSelect allLabel="All teams" value={team} onChange={setTeam} options={TEAMS.map((t) => ({ value: t, label: t }))} />
          <SearchInput value={query} onChange={setQuery} placeholder="Search vendor, service or owner" />
        </FilterBar>
        <DataTable
          key={view}
          label="Vendor reviews"
          columns={columns}
          rows={rows}
          rowId={(r) => r.id}
          noun="reviews"
          initialSort={{ key: "due" }}
          selectedId={openId}
          empty={{ title: "No reviews match these filters", hint: "Try another team or clear the search.", action: <Button onClick={reset}>Clear filters</Button> }}
        />
      </div>

      <ReviewPanel review={reviews.find((r) => r.id === openId)} onClose={() => setOpenId(undefined)} onUpdate={update} />
      <NewReviewDialog
        open={creating}
        onOpenChange={setCreating}
        onCreate={(draft) => {
          const id = `VR-${101 + reviews.length}`;
          setReviews([...reviews, { ...draft, id, status: "Not started", findings: [] }]);
          setView("open");
          setOpenId(id);
          toast(`Review of ${draft.vendor} added`);
        }}
      />
    </Page>
  );
}
