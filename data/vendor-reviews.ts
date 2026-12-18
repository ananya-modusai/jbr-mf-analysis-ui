/**
 * SAMPLE DATA, invented for this starter. Replace it with records shaped like the real ones.
 * Screens import from here only, so an engineer can swap this file for API calls without touching the screens.
 */

/** A fixed "today" keeps the samples stable and the server and browser in agreement. */
export const TODAY = "2026-12-16";

export const TEAMS = ["Technology", "Operations", "Finance", "Marketing"] as const;
export const PEOPLE = ["Meera Iyer", "Arjun Rao", "Sara Thomas", "Kabir Shah"] as const;
export const THEMES = ["Data protection", "Access control", "Business continuity", "Contract terms", "Insurance cover"] as const;

export type Team = (typeof TEAMS)[number];
export type Theme = (typeof THEMES)[number];
export type Risk = "High" | "Medium" | "Low";
export type ReviewStatus = "Not started" | "In review" | "Waiting on vendor" | "Completed";

export interface Finding {
  id: string;
  theme: Theme;
  severity: Risk;
  text: string;
}

export interface VendorReview {
  id: string;
  vendor: string;
  service: string;
  team: Team;
  owner?: string;
  risk: Risk;
  status: ReviewStatus;
  dueOn: string;
  findings: Finding[];
}

let findingCount = 0;
const finding = (theme: Theme, severity: Risk, text: string): Finding => ({ id: `F-${++findingCount}`, theme, severity, text });

export const VENDOR_REVIEWS: VendorReview[] = [
  { id: "VR-101", vendor: "Northlight Hosting", service: "Cloud hosting for the client portal", team: "Technology", owner: "Arjun Rao", risk: "High", status: "Waiting on vendor", dueOn: "2026-12-08", findings: [finding("Data protection", "High", "No record of where backups are stored"), finding("Access control", "High", "Shared administrator account still in use")] },
  { id: "VR-102", vendor: "Papertrail Print", service: "Statement printing and dispatch", team: "Operations", owner: "Sara Thomas", risk: "High", status: "In review", dueOn: "2026-12-11", findings: [finding("Data protection", "High", "Client addresses kept for longer than agreed"), finding("Contract terms", "Medium", "No right to audit in the current contract")] },
  { id: "VR-103", vendor: "Tallybook", service: "Expense management", team: "Finance", owner: "Meera Iyer", risk: "Medium", status: "In review", dueOn: "2026-12-14", findings: [finding("Access control", "Medium", "Leavers are removed monthly, not on the day")] },
  { id: "VR-104", vendor: "Ridgeway Couriers", service: "Document pick-up between offices", team: "Operations", risk: "Low", status: "Not started", dueOn: "2026-12-18", findings: [] },
  { id: "VR-105", vendor: "Signalpost", service: "Text message alerts to clients", team: "Technology", owner: "Arjun Rao", risk: "High", status: "In review", dueOn: "2026-12-19", findings: [finding("Business continuity", "High", "No fallback when the primary route is down")] },
  { id: "VR-106", vendor: "Brightside Studio", service: "Website and campaign design", team: "Marketing", owner: "Kabir Shah", risk: "Medium", status: "Waiting on vendor", dueOn: "2026-12-29", findings: [finding("Contract terms", "Medium", "Ownership of artwork is not stated")] },
  { id: "VR-107", vendor: "Ledgerline", service: "Accounting software", team: "Finance", owner: "Meera Iyer", risk: "High", status: "Not started", dueOn: "2027-01-06", findings: [finding("Business continuity", "Medium", "Recovery test is more than a year old")] },
  { id: "VR-108", vendor: "Quillform", service: "Electronic signatures", team: "Operations", owner: "Sara Thomas", risk: "Medium", status: "In review", dueOn: "2027-01-12", findings: [finding("Data protection", "Medium", "Sub-processor list is out of date"), finding("Access control", "Low", "Two-step sign-in is optional")] },
  { id: "VR-109", vendor: "Harbour Insurance Desk", service: "Group insurance administration", team: "Finance", owner: "Kabir Shah", risk: "Medium", status: "Not started", dueOn: "2027-01-28", findings: [finding("Insurance cover", "Medium", "Cover certificate expires in February")] },
  { id: "VR-110", vendor: "Fieldnote Research", service: "Client satisfaction surveys", team: "Marketing", owner: "Kabir Shah", risk: "Low", status: "Not started", dueOn: "2027-02-09", findings: [] },
  { id: "VR-111", vendor: "Keystone Access", service: "Office entry cards", team: "Operations", owner: "Sara Thomas", risk: "Medium", status: "Completed", dueOn: "2026-11-27", findings: [finding("Access control", "Low", "Visitor cards are not numbered")] },
  { id: "VR-112", vendor: "Copperwire Telecom", service: "Office phone lines and call recording", team: "Technology", owner: "Arjun Rao", risk: "High", status: "Completed", dueOn: "2026-11-20", findings: [finding("Data protection", "Medium", "Recordings are kept in two places")] },
  { id: "VR-113", vendor: "Mapleleaf Catering", service: "Office catering", team: "Operations", owner: "Sara Thomas", risk: "Low", status: "Completed", dueOn: "2026-11-12", findings: [] },
];

/** Reviews finished in each month, for the trend on the dashboard. */
export const COMPLETED_BY_MONTH = [
  { label: "Jul", onTime: 4, late: 2 },
  { label: "Aug", onTime: 5, late: 1 },
  { label: "Sep", onTime: 3, late: 3 },
  { label: "Oct", onTime: 6, late: 1 },
  { label: "Nov", onTime: 3, late: 0 },
];
