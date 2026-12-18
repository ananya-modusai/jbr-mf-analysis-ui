import { redirect } from "next/navigation";
import { NAV } from "@/components/app/nav";

/** Opens the first page in the sidebar. */
export default function Home() {
  redirect(NAV[0].items[0].href);
}
