"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PEOPLE, TEAMS, TODAY, type Risk, type Team, type VendorReview } from "@/data/vendor-reviews";
import { addDays } from "@/lib/format";

type Draft = Pick<VendorReview, "vendor" | "service" | "team" | "owner" | "risk" | "dueOn">;

export function NewReviewDialog({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (open: boolean) => void; onCreate: (draft: Draft) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="New review" description="Findings are added in the review itself.">
      <NewReviewForm
        onCancel={() => onOpenChange(false)}
        onCreate={(draft) => {
          onOpenChange(false);
          onCreate(draft);
        }}
      />
    </Dialog>
  );
}

const options = (values: readonly string[]) => values.map((v) => ({ value: v, label: v }));

function NewReviewForm({ onCancel, onCreate }: { onCancel: () => void; onCreate: (draft: Draft) => void }) {
  const [draft, setDraft] = useState<Draft>({ vendor: "", service: "", team: "Technology", risk: "Medium", dueOn: addDays(TODAY, 30) });
  const [submitted, setSubmitted] = useState(false);
  const set = (change: Partial<Draft>) => setDraft({ ...draft, ...change });

  const errors = {
    vendor: draft.vendor.trim() ? undefined : "Enter the vendor name",
    service: draft.service.trim() ? undefined : "Say what the vendor does for us",
    dueOn: draft.dueOn ? undefined : "Choose a due date",
  };
  const shown: Partial<typeof errors> = submitted ? errors : {};

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.values(errors).some(Boolean)) return;
    onCreate({ ...draft, vendor: draft.vendor.trim(), service: draft.service.trim() });
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <Field label="Vendor" htmlFor="vendor" error={shown.vendor}>
        <Input id="vendor" autoFocus value={draft.vendor} onChange={(e) => set({ vendor: e.target.value })} aria-invalid={!!shown.vendor} aria-describedby={shown.vendor && "vendor-error"} />
      </Field>
      <Field label="Service" htmlFor="service" error={shown.service}>
        <Input id="service" value={draft.service} onChange={(e) => set({ service: e.target.value })} aria-invalid={!!shown.service} aria-describedby={shown.service && "service-error"} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Team" htmlFor="team">
          <Select id="team" label="Team" value={draft.team} onValueChange={(v) => set({ team: v as Team })} options={options(TEAMS)} />
        </Field>
        <Field label="Risk" htmlFor="risk">
          <Select id="risk" label="Risk" value={draft.risk} onValueChange={(v) => set({ risk: v as Risk })} options={options(["High", "Medium", "Low"])} />
        </Field>
        <Field label="Owner" htmlFor="owner" hint="Can be assigned later">
          <Select id="owner" label="Owner" value={draft.owner} onValueChange={(v) => set({ owner: v })} options={options(PEOPLE)} placeholder="Unassigned" />
        </Field>
        <Field label="Due date" htmlFor="due" error={shown.dueOn}>
          <Input id="due" type="date" value={draft.dueOn} onChange={(e) => set({ dueOn: e.target.value })} aria-invalid={!!shown.dueOn} aria-describedby={shown.dueOn && "due-error"} />
        </Field>
      </div>
      <DialogFooter>
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary">
          Add review
        </Button>
      </DialogFooter>
    </form>
  );
}
