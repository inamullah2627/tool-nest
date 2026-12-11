import { DisclaimerPage } from "@/features/legal/disclaimer-page";
import { legalMetadata } from "@/config/legal-publication";

export const metadata = legalMetadata("/disclaimer");

export default function Page() {
  return <DisclaimerPage />;
}
