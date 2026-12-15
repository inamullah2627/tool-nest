"use client";

import type { CSSProperties, Dispatch, FormEvent, SetStateAction } from "react";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ContactVerification } from "./contact-verification";
import { sendContact } from "@/lib/contact/send-contact";
import { DesignFooter, DesignHeader } from "@/components/design/site-shell";
import { Icon, type IconName } from "@/components/design/icon";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";
import { tools } from "@/data/tools";
import {
  inquiryLabels,
  inquiryTypes,
  MESSAGE_LIMIT,
  showToolSelection,
  parseContactPreset,
  NAME_LIMIT,
  SUBJECT_LIMIT,
  EMAIL_LIMIT,
  validateContactFields,
  type ContactErrors,
  type ContactFields,
  type ContactField,
  type InquiryType,
} from "@/lib/contact/contact";

const emptyFields: ContactFields = {
  name: "",
  email: "",
  inquiry: "",
  tool: "",
  subject: "",
  message: "",
};

const purposes: Array<[IconName, string, string, string, InquiryType, string]> =
  [
    [
      "msg",
      "General Questions",
      "Have questions about SpiffyTool or how our tools work?",
      "Ask a Question",
      "general-inquiry",
      "#4F46E5",
    ],
    [
      "bulb",
      "Suggest a Tool",
      "Have an idea for a useful online tool? Share it with us.",
      "Suggest a Tool",
      "suggest-a-tool",
      "#9333EA",
    ],
    [
      "bug",
      "Report a Bug",
      "Found something that isn't working as expected? Help us improve it.",
      "Report an Issue",
      "report-a-bug",
      "#DC2626",
    ],
    [
      "shieldCheck",
      "Privacy Concerns",
      "Have questions about how SpiffyTool handles your information?",
      "Contact Us",
      "privacy-concern",
      "#059669",
    ],
  ];

const faqs = [
  [
    "Is SpiffyTool free to use?",
    "Yes. SpiffyTool is free to use, and no subscription is required.",
  ],
  [
    "Do I need an account to use SpiffyTool?",
    "No. You can use the tools without creating an account.",
  ],
  [
    "How can I suggest a new tool?",
    "Choose Suggest a Tool as the inquiry type and describe what the tool should do and who it would help.",
  ],
  [
    "How do I report a problem with a tool?",
    "Choose Report a Bug, select the relevant tool and describe what happened, what you expected and the browser or device you used.",
  ],
  [
    "Does SpiffyTool store contact information?",
    "When you send a message, SpiffyTool handles your contact details and message by email so we can review and respond to your inquiry.",
  ],
  [
    "Can I request a feature for an existing tool?",
    "Yes. Choose Feature Request, select the tool and describe the improvement you have in mind.",
  ],
  [
    "How can I ask about privacy?",
    "Choose Privacy Concern and describe your question without including passwords or other sensitive details.",
  ],
] as const;

function FieldError({ id, error }: { id: string; error?: string }) {
  return (
    <div className="contact-error" id={id}>
      {error && (
        <>
          <Icon name="alert" size={14} />
          {error}
        </>
      )}
    </div>
  );
}

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const contactUrl = process.env.NEXT_PUBLIC_CONTACT_API_URL;
const toolSlugs = new Set(tools.map(({ slug }) => slug));

function ContactPreset({
  setFields,
}: {
  setFields: Dispatch<SetStateAction<ContactFields>>;
}) {
  const params = useSearchParams();
  const inquiry = params.get("inquiry") ?? undefined;
  const tool = params.get("tool") ?? undefined;
  useEffect(() => {
    setFields((fields) => ({
      ...fields,
      ...parseContactPreset(inquiry, tool, toolSlugs),
    }));
  }, [inquiry, tool, setFields]);
  return null;
}

export function ContactPage() {
  const [fields, setFields] = useState<ContactFields>(emptyFields);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [token, setToken] = useState("");
  const [widgetVersion, setWidgetVersion] = useState(0);
  const inFlight = useRef(false);
  const [openFaq, setOpenFaq] = useState(0);
  const formCard = useRef<HTMLDivElement>(null);
  const firstField = useRef<HTMLInputElement>(null);

  const update = (key: keyof ContactFields, value: string) => {
    if (inFlight.current) return;
    setFields((current) => {
      const next = { ...current, [key]: value } as ContactFields;
      if (key === "inquiry" && !showToolSelection(value as InquiryType))
        next.tool = "";
      return next;
    });
    if (key !== "tool" && errors[key as ContactField]) {
      setErrors((current) => ({ ...current, [key]: undefined }));
    }
    setStatus("");
  };

  const selectPurpose = (inquiry: InquiryType) => {
    update("inquiry", inquiry);
    formCard.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(
      () => firstField.current?.focus({ preventScroll: true }),
      400,
    );
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (inFlight.current) return;
    setSent(false);
    const nextErrors = validateContactFields(fields);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatus(
        "Please fix the highlighted fields. Your entries have been kept.",
      );
      const firstError = Object.keys(nextErrors)[0] as ContactField;
      document.getElementById(`contact-${firstError}`)?.focus();
      return;
    }
    if (!contactUrl || !siteKey) {
      setStatus("Message delivery is not configured yet.");
      return;
    }
    if (!token) {
      setStatus(
        "Please complete the security check before sending your message.",
      );
      return;
    }
    inFlight.current = true;
    setPending(true);
    setStatus("");
    try {
      const error = await sendContact(contactUrl, fields, token);
      if (error) {
        setStatus(error);
      } else {
        setFields(emptyFields);
        setSent(true);
        setStatus("Thank you. Your message was accepted for sending.");
      }
    } catch {
      setStatus(
        "We could not confirm your submission. Please try again later.",
      );
    } finally {
      setToken("");
      setWidgetVersion((version) => version + 1);
      inFlight.current = false;
      setPending(false);
    }
  };

  return (
    <div className="contact-page">
      <Suspense fallback={null}>
        <ContactPreset setFields={setFields} />
      </Suspense>
      <DesignHeader />
      <main id="main-content" tabIndex={-1}>
        <section className="hero ph contact-hero">
          <div className="wrap">
            <nav className="bcr" aria-label="Breadcrumb">
              <Link href="/">
                <Icon name="home" size={14} />
                Home
              </Link>
              <Icon name="chev" size={14} />
              <span aria-current="page">Contact</span>
            </nav>
            <span className="eyebrow">
              <Icon name="msg" size={14} />
              GET IN TOUCH
            </span>
            <h1>We&apos;d Love to Hear From You</h1>
            <p className="lead">
              Have a question, found a bug or have an idea for a new tool? Share
              your feedback and help us make SpiffyTool better.
            </p>
          </div>
        </section>

        <section className="contact-main-section">
          <div className="wrap">
            <div className="contact-layout">
              <div className="contact-form-card" ref={formCard}>
                <h2>Send Us a Message</h2>
                <p>
                  Fill out the form below to share your questions, suggestions
                  or feedback.
                </p>
                <div role="alert">
                  {status && !sent && (
                    <div className="contact-status">
                      <Icon name="info" size={18} />
                      <span>{status}</span>
                    </div>
                  )}
                </div>
                <form noValidate onSubmit={submit}>
                  <div className="contact-field-row">
                    <div className="contact-field">
                      <label htmlFor="contact-name">
                        Full Name <span aria-hidden="true">*</span>
                      </label>
                      <input
                        ref={firstField}
                        className="contact-input"
                        id="contact-name"
                        disabled={pending}
                        required
                        maxLength={NAME_LIMIT}
                        value={fields.name}
                        onChange={(e) => update("name", e.target.value)}
                        autoComplete="name"
                        placeholder="Enter your name"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby="contact-name-error"
                      />
                      <FieldError
                        id="contact-name-error"
                        error={errors.name}
                      />
                    </div>
                    <div className="contact-field">
                      <label htmlFor="contact-email">
                        Email Address <span aria-hidden="true">*</span>
                      </label>
                      <input
                        className="contact-input"
                        id="contact-email"
                        disabled={pending}
                        required
                        maxLength={EMAIL_LIMIT}
                        type="email"
                        value={fields.email}
                        onChange={(e) => update("email", e.target.value)}
                        autoComplete="email"
                        placeholder="Enter your email address"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby="contact-email-error"
                      />
                      <FieldError
                        id="contact-email-error"
                        error={errors.email}
                      />
                    </div>
                  </div>
                  <div className="contact-field">
                    <label htmlFor="contact-inquiry">
                      Inquiry Type <span aria-hidden="true">*</span>
                    </label>
                    <select
                      className="contact-input"
                      id="contact-inquiry"
                      disabled={pending}
                      required
                      value={fields.inquiry}
                      onChange={(e) => update("inquiry", e.target.value)}
                      aria-invalid={Boolean(errors.inquiry)}
                      aria-describedby="contact-inquiry-error"
                    >
                      <option value="">Select an inquiry type</option>
                      {inquiryTypes.map((type) => (
                        <option key={type} value={type}>
                          {inquiryLabels[type]}
                        </option>
                      ))}
                    </select>
                    <FieldError
                      id="contact-inquiry-error"
                      error={errors.inquiry}
                    />
                  </div>
                  {showToolSelection(fields.inquiry) && (
                    <div className="contact-field">
                      <label htmlFor="contact-tool">
                        Tool Name{" "}
                        <span className="contact-optional">Optional</span>
                      </label>
                      <select
                        className="contact-input"
                        id="contact-tool"
                        disabled={pending}
                        value={fields.tool}
                        onChange={(e) => update("tool", e.target.value)}
                      >
                        <option value="">Select a tool (optional)</option>
                        {tools.map((tool) => (
                          <option key={tool.slug} value={tool.slug}>
                            {tool.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div className="contact-field">
                    <label htmlFor="contact-subject">
                      Subject <span aria-hidden="true">*</span>
                    </label>
                    <input
                      className="contact-input"
                      id="contact-subject"
                      disabled={pending}
                      required
                      maxLength={SUBJECT_LIMIT}
                      value={fields.subject}
                      onChange={(e) => update("subject", e.target.value)}
                      placeholder="What is your message about?"
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby="contact-subject-error"
                    />
                    <FieldError
                      id="contact-subject-error"
                      error={errors.subject}
                    />
                  </div>
                  <div className="contact-field">
                    <label htmlFor="contact-message">
                      Message <span aria-hidden="true">*</span>
                    </label>
                    <textarea
                      className="contact-input"
                      id="contact-message"
                      disabled={pending}
                      required
                      rows={6}
                      maxLength={MESSAGE_LIMIT}
                      value={fields.message}
                      onChange={(e) => update("message", e.target.value)}
                      placeholder="Tell us how we can help..."
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby="contact-message-error contact-count"
                    />
                    <div
                      className="contact-count"
                      id="contact-count"
                      aria-live="polite"
                    >
                      {fields.message.length.toLocaleString()} /{" "}
                      {MESSAGE_LIMIT.toLocaleString()}
                    </div>
                    <FieldError
                      id="contact-message-error"
                      error={errors.message}
                    />
                  </div>
                  <p className="contact-privacy">
                    We use the information you submit to handle your inquiry.
                    Please leave out passwords, payment details, medical
                    information, and other sensitive personal information we
                    do not need. Read our{" "}
                    <Link href="/privacy-policy">Privacy Policy</Link>.
                  </p>
                  {contactUrl && siteKey && (
                    <ContactVerification
                      key={widgetVersion}
                      siteKey={siteKey}
                      onToken={setToken}
                    />
                  )}
                  <button
                    className="btn pr contact-submit"
                    type="submit"
                    disabled={pending}
                    aria-busy={pending}
                  >
                    <Icon name="send" size={16} />
                    {pending ? "Sending…" : "Send Message"}
                  </button>
                  <div role="status" aria-live="polite">
                    {(pending || (sent && status)) && (
                      <div className="contact-status">
                        <Icon name="info" size={18} />
                        <span>
                          {pending ? "Sending your message…" : status}
                        </span>
                      </div>
                    )}
                  </div>
                  {(!contactUrl || !siteKey) && (
                    <p className="contact-notice">
                      <Icon name="info" size={14} />
                      Message delivery is unavailable on this site.
                    </p>
                  )}
                </form>
              </div>

              <aside
                className="contact-help"
                aria-labelledby="contact-help-title"
              >
                <h2 id="contact-help-title">How Can We Help?</h2>
                <div className="contact-purpose-list">
                  {purposes.map(
                    ([icon, title, description, action, inquiry, color]) => (
                      <article
                        className="tc contact-purpose"
                        style={{ "--c": color } as CSSProperties}
                        key={inquiry}
                      >
                        <span className="cico">
                          <Icon name={icon} size={22} />
                        </span>
                        <div>
                          <h3>{title}</h3>
                          <p>{description}</p>
                          <button
                            className="use"
                            type="button"
                            onClick={() => selectPurpose(inquiry)}
                          >
                            {action}
                            <Icon name="arrow" size={16} />
                          </button>
                        </div>
                      </article>
                    ),
                  )}
                </div>
                <div className="contact-resources">
                  <h3>Looking for Something Else?</h3>
                  {[
                    ["grid", "Explore All Tools", "/tools"],
                    ["layers", "Browse Tool Categories", "/#categories"],
                    ["file", "Read Our Blog", "/blog"],
                    ["user", "Learn About SpiffyTool", "/about"],
                  ].map(([icon, label, href]) => (
                    <Link key={label} href={href} className="contact-resource">
                      <span>
                        <Icon name={icon as IconName} size={18} />
                      </span>
                      {label}
                      <Icon name="arrow" size={16} />
                    </Link>
                  ))}
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section className="contact-faq-section">
          <div className="wrap">
            <div className="sh c">
              <span className="eyebrow">QUICK ANSWERS</span>
              <JsonLd data={buildFaqPageSchema(faqs)} />
              <h2>Frequently Asked Questions</h2>
            </div>
            <div className="faq">
              {faqs.map(([question, answer], index) => (
                <div
                  className={`qi ${openFaq === index ? "open" : ""}`}
                  key={question}
                >
                  <button
                    type="button"
                    aria-expanded={openFaq === index}
                    aria-controls={`contact-faq-${index}`}
                    onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                  >
                    {question}
                    <Icon name="plus" size={20} />
                  </button>
                  <p className="qa" id={`contact-faq-${index}`}>
                    {answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="contact-feedback-section">
          <div className="wrap">
            <div className="contact-feedback">
              <div className="contact-feedback-copy">
                <span className="cico">
                  <Icon name="heart" size={26} />
                </span>
                <div>
                  <h2>Your Feedback Makes SpiffyTool Better</h2>
                  <p>
                    Every suggestion, bug report and piece of feedback helps us
                    understand what users need and improve the SpiffyTool
                    experience.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="btn pr"
                onClick={() => selectPurpose("general-inquiry")}
              >
                Share Your Feedback
              </button>
            </div>
          </div>
        </section>

        <section className="contact-cta-section">
          <div className="wrap">
            <div className="cta contact-cta">
              <span className="mono-d contact-mono-left">{"{ }"}</span>
              <span className="mono-d contact-mono-right">&lt;/&gt;</span>
              <h2>Find the Right Tool for Your Next Task</h2>
              <p>
                Explore our collection of free online utilities designed to
                simplify your everyday workflow.
              </p>
              <Link href="/tools" className="btn w">
                Explore All Tools
              </Link>
              <Link href="/#categories" className="sl">
                Browse Categories
              </Link>
            </div>
          </div>
        </section>
      </main>
      <DesignFooter />
    </div>
  );
}
