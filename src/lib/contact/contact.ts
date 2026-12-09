export const inquiryTypes = [
  "general-inquiry",
  "suggest-a-tool",
  "report-a-bug",
  "feature-request",
  "privacy-concern",
  "business-inquiry",
  "other",
] as const;

export type InquiryType = (typeof inquiryTypes)[number];

export const inquiryLabels: Record<InquiryType, string> = {
  "general-inquiry": "General Inquiry",
  "suggest-a-tool": "Suggest a Tool",
  "report-a-bug": "Report a Bug",
  "feature-request": "Feature Request",
  "privacy-concern": "Privacy Concern",
  "business-inquiry": "Business Inquiry",
  other: "Other",
};

export type ContactFields = {
  name: string;
  email: string;
  inquiry: InquiryType | "";
  tool: string;
  subject: string;
  message: string;
};

export type ContactField = keyof Omit<ContactFields, "tool">;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const MESSAGE_LIMIT = 2_000;
export const CONTACT_ACTION = "contact";
export const NAME_LIMIT = 100;
export const SUBJECT_LIMIT = 150;
export const EMAIL_LIMIT = 254;
const EMAIL_PATTERN =
  /^[a-z0-9!#$%&'*+\/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+\/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;
const LINE_BREAK_OR_CONTROL = /[\p{Cc}\p{Zl}\p{Zp}]/u;
const MESSAGE_CHARACTERS = /^(?:[^\p{Cc}]|[\r\n\t])+$/u;

export function isContactEmail(value: string) {
  return (
    value.length <= EMAIL_LIMIT &&
    !LINE_BREAK_OR_CONTROL.test(value) &&
    value.indexOf("@") <= 64 &&
    EMAIL_PATTERN.test(value)
  );
}

export function isInquiryType(value: unknown): value is InquiryType {
  return (
    typeof value === "string" && inquiryTypes.includes(value as InquiryType)
  );
}

export function validateContactFields(fields: ContactFields): ContactErrors {
  const errors: ContactErrors = {};
  if (!fields.name.trim()) errors.name = "Please enter your name.";
  else if (
    fields.name.length > NAME_LIMIT ||
    LINE_BREAK_OR_CONTROL.test(fields.name)
  )
    errors.name = "Enter a name of up to 100 characters on one line.";
  if (!fields.email.trim()) errors.email = "Please enter your email address.";
  else if (
    LINE_BREAK_OR_CONTROL.test(fields.email) ||
    fields.email.length > EMAIL_LIMIT ||
    !isContactEmail(fields.email.trim())
  )
    errors.email = "Please enter a valid email address.";
  if (!isInquiryType(fields.inquiry))
    errors.inquiry = "Please select an inquiry type.";
  if (!fields.subject.trim()) errors.subject = "Please enter a subject.";
  else if (
    fields.subject.length > SUBJECT_LIMIT ||
    LINE_BREAK_OR_CONTROL.test(fields.subject)
  )
    errors.subject = "Enter a subject of up to 150 characters on one line.";
  if (!fields.message.trim()) errors.message = "Please enter a message.";
  else if (fields.message.length > MESSAGE_LIMIT)
    errors.message = `Message must be ${MESSAGE_LIMIT.toLocaleString("en-US")} characters or fewer.`;
  else if (!MESSAGE_CHARACTERS.test(fields.message))
    errors.message = "Please remove unsupported characters from your message.";
  return errors;
}

export function showToolSelection(inquiry: InquiryType | "") {
  return inquiry === "report-a-bug" || inquiry === "feature-request";
}

export function parseContactPreset(
  inquiry: string | string[] | undefined,
  tool: string | string[] | undefined,
  validToolSlugs: ReadonlySet<string>,
) {
  const inquiryValue = Array.isArray(inquiry) ? inquiry[0] : inquiry;
  const toolValue = Array.isArray(tool) ? tool[0] : tool;
  const validInquiry = isInquiryType(inquiryValue) ? inquiryValue : "";
  return {
    inquiry: validInquiry,
    tool:
      showToolSelection(validInquiry) &&
      toolValue &&
      validToolSlugs.has(toolValue)
        ? toolValue
        : "",
  } as const;
}
