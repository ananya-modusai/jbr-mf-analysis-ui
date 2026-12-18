import { Facts, PanelSection, SidePanel } from "@/components/blocks/side-panel";
import { DateText, Person } from "@/components/blocks/text";
import { Button } from "@/components/ui/button";
import { ActionMenu } from "@/components/ui/menu";
import { PEOPLE, TODAY, type VendorReview } from "@/data/vendor-reviews";
import { ReviewStatusText, RiskStatus } from "@/features/vendor-reviews/status";
import { dueLabel } from "@/lib/format";

export function ReviewPanel({ review, onClose, onUpdate }: { review?: VendorReview; onClose: () => void; onUpdate: (id: string, change: Partial<VendorReview>, message: string) => void }) {
  if (!review) return null;
  const done = review.status === "Completed";
  return (
    <SidePanel
      open
      onClose={onClose}
      title={review.vendor}
      meta={
        <>
          <span className="font-mono tabular-nums">{review.id}</span>
          <ReviewStatusText status={review.status} />
        </>
      }
      actions={
        <>
          {!done && (
            <Button size="sm" onClick={() => onUpdate(review.id, { status: "Completed" }, `${review.vendor} marked completed`)}>
              Mark completed
            </Button>
          )}
          <ActionMenu
            label={review.vendor}
            actions={[
              ...PEOPLE.filter((p) => p !== review.owner).map((p) => ({ label: `Assign to ${p}`, onSelect: () => onUpdate(review.id, { owner: p }, `Assigned to ${p}`) })),
              ...(done ? [{ label: "Reopen review", onSelect: () => onUpdate(review.id, { status: "In review" }, `${review.vendor} reopened`) }] : []),
            ]}
          />
        </>
      }
    >
      <Facts
        items={[
          { label: "Service", value: review.service, wide: true },
          { label: "Team", value: review.team },
          { label: "Owner", value: <Person name={review.owner} /> },
          { label: "Risk", value: <RiskStatus risk={review.risk} /> },
          {
            label: "Due",
            value: (
              <span className={!done && review.dueOn < TODAY ? "text-red-700" : undefined}>
                <DateText iso={review.dueOn} />
                {!done && <span className="ml-2 text-xs">{dueLabel(review.dueOn, TODAY)}</span>}
              </span>
            ),
          },
        ]}
      />
      <PanelSection title="Findings">
        {review.findings.length ? (
          <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200">
            {review.findings.map((f) => (
              <li key={f.id} className="flex items-start justify-between gap-4 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-body">{f.text}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{f.theme}</p>
                </div>
                <RiskStatus risk={f.severity} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-gray-500">No findings recorded yet.</p>
        )}
      </PanelSection>
    </SidePanel>
  );
}
