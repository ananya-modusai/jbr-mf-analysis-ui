"use client";

import { EmptyState } from "@/components/blocks/feedback";
import { Page } from "@/components/blocks/page";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return (
    <Page>
      <EmptyState title="This page could not load" hint="Try again. If it keeps happening, tell the engineering team." action={<Button onClick={retry}>Try again</Button>} />
    </Page>
  );
}
