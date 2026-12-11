import { TermsAndConditionsPage } from "@/features/legal/terms-and-conditions-page";
import { legalMetadata } from "@/config/legal-publication";

export const metadata = legalMetadata("/terms-and-conditions");

export default function Page() {
  return <TermsAndConditionsPage />;
}
