import type { Metadata } from "next";
import { VendorReviewsView } from "@/features/vendor-reviews/vendor-reviews-view";

export const metadata: Metadata = { title: "Vendor reviews" };

/** `?focus=VR-101` opens that record, so any figure or row elsewhere in the app can link straight to it. */
export default async function VendorReviewsPage({ searchParams }: PageProps<"/vendor-reviews">) {
  const { focus } = await searchParams;
  const focusId = typeof focus === "string" ? focus : undefined;
  return <VendorReviewsView key={focusId} focusId={focusId} />;
}
