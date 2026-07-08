import { redirect } from "next/navigation";

/**
 * Legacy route: /mypage/seminar-discovery-lab
 * Redirects to /mypage/seminar-discovery-lab/v2.
 *
 * Original page implementation (Seminar Discovery Lab – experimental UI)
 * has been retired; use v2 instead. Previous code can be recovered from git history.
 */
export default function SeminarDiscoveryLabPage() {
  redirect("/mypage/seminar-discovery-lab/v2");
}
