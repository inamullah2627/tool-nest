import {
  LegalPageLayout,
  type LegalSection,
} from "@/components/legal/legal-page-layout";

const sections: LegalSection[] = [
  {
    id: "privacy-introduction",
    title: "Introduction",
    content: (
      <>
        <p>
          SpiffyTool provides browser-based tools for code, text, metadata,
          images, PDFs, and date calculations. The individual operator
          identified for this draft is Inam Ullah, based in Pakistan. The
          operator’s legal identity is pending final confirmation.
        </p>
        <p>
          This notice covers the SpiffyTool website and its operational tools. It
          explains what happens to the inputs you give a tool, what your browser
          remembers, and what information can accompany a website request.
        </p>
      </>
    ),
  },
  {
    id: "privacy-information",
    title: "Information and Data Processing",
    content: (
      <>
        <p>
          Tool inputs include text, code, metadata, selected files, and
          calculation inputs such as dates. Tools use these inputs to produce
          results such as formatted code, compressed images, merged PDFs, or
          date calculations.
        </p>
        <p>
          Separately, the site remembers certain display and tool preferences on
          your device. Website requests can carry search terms or filters. The
          Contact form holds the details you enter in the browser while you use
          the form.
        </p>
      </>
    ),
  },
  {
    id: "privacy-tool-processing",
    title: "Browser-Based Tool Processing",
    content: (
      <>
        <p>
          The 13 operational tools covered by the audit process supported inputs
          in your browser. Depending on the tool, processing uses browser
          component state, Web Workers, local file objects, canvas, or temporary
          browser-managed buffers. Some tools create Blobs and object URLs for
          previews or downloads.
        </p>
        <p>
          The inspected processing paths handle tool inputs without sending them
          to a SpiffyTool server or an external processing API. Your browser still
          makes ordinary requests for pages, assets, and some worker code.
          Source review covered all 13 tools. Local browser network spot checks
          covered Word Counter, Image Compressor, and PDF Merger.
        </p>
      </>
    ),
  },
  {
    id: "privacy-files",
    title: "Selected Files and Generated Results",
    content: (
      <>
        <p>
          When you choose files for Image Compressor, PDF Merger, or a tool that
          accepts text files, the tool reads them locally. Where available,
          downloads are generated in the browser and clipboard actions run when
          you choose to copy or paste. Downloaded files and copied content can
          remain on your device.
        </p>
        <p>
          Where used, the application releases preview or download object URLs
          and closes workers as their workspaces or previews are cleared.
          Browser-managed memory and storage behavior varies. Resource cleanup
          does not guarantee secure erasure or deletion on a fixed schedule.
          Image Compressor can keep an original file when appropriate, so image
          metadata such as location information may survive.
        </p>
      </>
    ),
  },
  {
    id: "privacy-requests",
    title: "Website Requests and Site Search",
    content: (
      <>
        <p>
          Opening or navigating SpiffyTool makes ordinary requests for pages and
          assets. Search terms and filters can appear in URL query parameters
          and may be sent with site requests. Contact links may include an
          inquiry type or a tool selection in the URL. Those URLs may appear in
          browser history and may be handled by the eventual hosting
          infrastructure.
        </p>
        <p>
          Avoid entering sensitive personal information into site search. The
          production host and its request handling, logging, and retention
          practices still need to be confirmed before public launch.
        </p>
      </>
    ),
  },
  {
    id: "privacy-storage",
    title: "Cookies and Local Storage",
    content: (
      <>
        <p>
          Cookies can accompany browser requests. Local storage keeps values on
          your device for the site to read and does not automatically attach
          them to requests. No application-set cookies were detected in the
          sampled local runtime. Production behavior still needs to be checked.
        </p>
        <ul>
          <li>
            <code>theme</code> Stores the selected display theme. It has no
            application-defined expiration. You can change the theme using the
            site control.
          </li>
          <li>
            <code>toolnest:favorites</code> Stores IDs of tools you choose to
            favorite. Remove a tool from favorites or clear browser site data to
            remove the saved selection.
          </li>
          <li>
            <code>toolnest:recent</code> Automatically records up to eight tool
            IDs during supported tool interactions. Older entries are replaced
            as the list fills. There is no time-based expiration.
          </li>
        </ul>
        <p>
          You can clear all three entries by clearing SpiffyTool’s site data in
          your browser. These preferences are separate from tool processing.
          Tool inputs, selected files, and generated results are not
          intentionally written to these keys. Whether automatic recent-tool
          history requires consent or qualifies for an exception must be
          assessed before launch.
        </p>
      </>
    ),
  },
  {
    id: "privacy-contact",
    title: "Contact and Communications",
    content: (
      <>
        <p>
          The contact form asks for your name, email address, inquiry type,
          subject, and message. For a bug report or feature request, you can
          also select a tool. We use these details to review feedback,
          investigate issues, and respond to your inquiry.
        </p>
        <p>
          When contact delivery is enabled, Cloudflare Turnstile runs a security
          check in your browser to help block automated submissions. Cloudflare
          processes browser and connection information for this check. When you
          submit, a Cloudflare Worker validates your form and verification
          token, uses your IP address to limit repeated requests, and passes
          accepted messages to Cloudflare Email Service for sending to our
          inbox. We use your email address to reply. Please leave passwords and
          other sensitive details out of your message.
        </p>
      </>
    ),
  },
  {
    id: "privacy-analytics",
    title: "Analytics and Advertising",
    content: (
      <>
        <p>
          The audited application has no active analytics or advertising
          integration. Google Analytics and Google AdSense are planned for after
          deployment. Before either is activated, SpiffyTool needs to review the
          data it would collect or share, update its disclosures, and assess the
          consent or other controls required.
        </p>
      </>
    ),
  },
  {
    id: "privacy-third-parties",
    title: "Third-Party Services",
    content: (
      <>
        <p>
          Next.js serves the website, and Google Fonts are bundled during the
          build. PDF.js and pdf-lib support local PDF preview and merging. Other
          bundled libraries help with formatting, compression, and conversion.
          In the inspected paths, these libraries run as part of SpiffyTool
          without sending tool inputs to an external processing service.
        </p>
        <p>
          When you follow a link to another website, that site handles your
          visit under its own privacy practices. Cloudflare provides the contact
          form services described above.
        </p>
      </>
    ),
  },
  {
    id: "privacy-retention",
    title: "Data Retention",
    content: (
      <>
        <p>
          Tool inputs and generated results generally stay in temporary
          browser-managed state. Reloading or closing the page ordinarily
          discards the state managed by the application. Saved preferences last
          as described above. Downloaded files remain under your control, and
          copied content can remain in the clipboard depending on your browser
          and operating system.
        </p>
        <p>
          Production request retention still needs to be confirmed. The contact
          form uses email for correspondence. Submitted messages and replies may
          remain in the inbox.
        </p>
      </>
    ),
  },
  {
    id: "privacy-security",
    title: "Data Security",
    content: (
      <>
        <p>
          Processing supported tool inputs in your browser limits what needs to
          be sent to a server. Avoid entering passwords, private keys, or other
          sensitive information, and check where your browser saves files and
          what your clipboard retains. Production security controls still need
          to be reviewed after the host is selected and the site is deployed for
          verification.
        </p>
      </>
    ),
  },
  {
    id: "privacy-children",
    title: "Children’s Privacy",
    content: (
      <>
        <p>
          SpiffyTool offers general-purpose utilities intended to remain
          accessible without a general age gate. Access to the tools is separate
          from the collection of children’s personal information. Children
          should avoid entering unnecessary personal details in tools, site
          search, or the Contact form.
        </p>
        <p>
          Children’s privacy obligations and collection through the Contact form
          require qualified legal review.
        </p>
      </>
    ),
  },
  {
    id: "privacy-rights",
    title: "Privacy Rights and Choices",
    content: (
      <>
        <p>
          You can clear SpiffyTool site data, remove favorites, manage downloaded
          files and clipboard contents, and keep sensitive information out of
          search queries. These are controls you can use on your device. Any
          statutory privacy rights depend on the applicable law and your
          circumstances.
        </p>
        <p>
          You can choose Privacy Concern on the contact form once delivery is
          enabled. The operator still needs to confirm how rights requests will
          be handled.
        </p>
      </>
    ),
  },
  {
    id: "privacy-transfers",
    title: "International Users and Data Transfers",
    content: (
      <>
        <p>
          SpiffyTool is intended for an international audience. The operator’s
          supplied country is Pakistan. Hosting and infrastructure providers,
          processing locations, and any applicable international transfer
          arrangements are pending confirmation.
        </p>
      </>
    ),
  },
  {
    id: "privacy-changes",
    title: "Changes to This Policy",
    content: (
      <>
        <p>
          SpiffyTool may update this notice as its features, infrastructure, or
          data practices change. The effective date is pending final launch
          approval and legal review.
        </p>
      </>
    ),
  },
  {
    id: "privacy-contact-us",
    title: "Contact Information",
    content: (
      <>
        <p>
          The <a href="/contact?inquiry=privacy-concern">Contact page</a> lets
          you open the form with Privacy Concern selected. We will verify that
          the inbox receives messages before relying on it for privacy requests.
        </p>
      </>
    ),
  },
];

export function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      label="LEGAL & PRIVACY"
      description="How SpiffyTool handles tool inputs, browser preferences, and website requests."
      icon="shieldCheck"
      updated="Draft — effective date pending"
      draftNotice={
        <>
          <strong>Draft content.</strong> Hosting, a working privacy contact,
          and legal review are pending. This draft is excluded from indexing.
        </>
      }
      highlights={[
        {
          icon: "monitor",
          title: "Browser-Based Processing",
          description:
            "The audited tools process supported inputs in your browser.",
        },
        {
          icon: "user",
          title: "No Account Required",
          description:
            "The current application has no registration or account system.",
        },
        {
          icon: "eye",
          title: "Browser Preferences",
          description:
            "This browser can remember your theme, favorites, and recent tools.",
        },
        {
          icon: "shieldCheck",
          title: "Contact by Email",
          description:
            "Cloudflare helps verify and send contact submissions when delivery is enabled.",
        },
      ]}
      sections={sections}
      contactHeading="Privacy Contact"
      contactText="Choose Privacy Concern to ask how SpiffyTool handles your information."
      contactHref="/contact?inquiry=privacy-concern"
      contactIcon="shieldCheck"
      relatedDocuments={[
        { title: "Terms & Conditions", href: "/terms-and-conditions" },
        { title: "Disclaimer", href: "/disclaimer" },
      ]}
    />
  );
}
