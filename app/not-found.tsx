import Link from "next/link";
import { EmptyState } from "@/components/blocks/feedback";
import { Page } from "@/components/blocks/page";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Page>
      <EmptyState
        title="Page not found"
        hint="It may have moved, or the link may be wrong."
        action={
          <Button asChild>
            <Link href="/">Go to the start page</Link>
          </Button>
        }
      />
    </Page>
  );
}
