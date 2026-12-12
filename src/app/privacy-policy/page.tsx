import { PrivacyPolicyPage } from "@/features/legal/privacy-policy-page";
import { legalMetadata } from "@/config/legal-publication";

export const metadata = legalMetadata("/privacy-policy");

export default function Page() {
  return <PrivacyPolicyPage />;
}
