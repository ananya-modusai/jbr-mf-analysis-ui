import { Status, type Tone } from "@/components/blocks/text";
import type { ReviewStatus, Risk } from "@/data/vendor-reviews";

const RISK: Record<Risk, Tone> = { High: "red", Medium: "amber", Low: "gray" };
const REVIEW: Record<ReviewStatus, Tone> = { "Not started": "gray", "In review": "blue", "Waiting on vendor": "amber", Completed: "green" };

export const RiskStatus = ({ risk }: { risk: Risk }) => <Status tone={RISK[risk]}>{risk}</Status>;
export const ReviewStatusText = ({ status }: { status: ReviewStatus }) => <Status tone={REVIEW[status]}>{status}</Status>;
