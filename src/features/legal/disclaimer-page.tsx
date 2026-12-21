import { LegalPageLayout } from "@/components/legal/legal-page-layout";
import { sections } from "@/data/legal/disclaimer";
export function DisclaimerPage() {
  return (
    <LegalPageLayout
      document="/disclaimer"
      title="Disclaimer"
      label="LEGAL INFORMATION"
      description="How to verify results and understand the limits of SpiffyTool’s utilities and guides."
      icon="info"
      sections={sections}
      contactHeading="Questions?"
      contactText="Send us your questions through the contact form."
      contactHref="/contact"
      relatedDocuments={[
        { title: "Privacy Policy", href: "/privacy-policy" },
        { title: "Terms & Conditions", href: "/terms-and-conditions" },
      ]}
    />
  );
}
