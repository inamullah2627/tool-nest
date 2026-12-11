import { LegalPageLayout } from "@/components/legal/legal-page-layout";
import { sections } from "@/data/legal/terms-and-conditions";
export function TermsAndConditionsPage() {
  return (
    <LegalPageLayout
      document="/terms-and-conditions"
      title="Terms &amp; Conditions"
      label="LEGAL INFORMATION"
      description="Rules and responsibilities for using SpiffyTool."
      icon="file"
      sections={sections}
      contactHeading="Questions?"
      contactText="Use the contact form when message delivery is available."
      contactHref="/contact"
      relatedDocuments={[
        { title: "Privacy Policy", href: "/privacy-policy" },
        { title: "Disclaimer", href: "/disclaimer" },
      ]}
    />
  );
}
