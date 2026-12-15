// Shared by the contact form (client) and the send action (server).

export const projectTypes = [
  { value: "build-home", label: "Build a home" },
  { value: "renovate-home", label: "Renovate a home" },
  { value: "commercial", label: "Build commercial" },
  { value: "hospitality", label: "Create hospitality" },
  { value: "institutional", label: "Institutional building" },
  { value: "interiors", label: "Interior design" },
  { value: "landscape", label: "Landscape design" },
  { value: "permission", label: "Permission & approvals" },
  { value: "advisory", label: "Property advisory" },
  { value: "not-sure", label: "Not sure yet" },
];

export const timelines = ["Immediately", "Within 1–3 months", "Within 3–6 months", "6+ months", "Just exploring"];

export type ContactFields = {
  name: string;
  phone: string;
  email: string;
  type: string;
  location: string;
  budget: string;
  start: string;
  message: string;
};

export type FieldName = keyof ContactFields;

export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Partial<Record<FieldName, string>>;
  /** Increments on every result so the form can react even to two identical results in a row. */
  at?: number;
};

export const initialContactState: ContactState = { status: "idle" };

export function readFields(fd: FormData): ContactFields {
  const get = (k: string) => String(fd.get(k) ?? "").trim();
  return {
    name: get("name"),
    phone: get("phone"),
    email: get("email"),
    type: get("type"),
    location: get("location"),
    budget: get("budget"),
    start: get("start"),
    message: get("message"),
  };
}

export function validate(f: ContactFields) {
  const errors: Partial<Record<FieldName, string>> = {};
  if (f.name.length < 2) errors.name = "Please enter your name.";
  else if (f.name.length > 80) errors.name = "Please keep your name under 80 characters.";
  const digits = f.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 13) errors.phone = "Please enter a valid phone / WhatsApp number.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email) || f.email.length > 120) errors.email = "Please enter a valid email address.";
  if (!projectTypes.some((p) => p.value === f.type)) errors.type = "Please choose a project type.";
  if (f.location.length < 2 || f.location.length > 120) errors.location = "Please enter the project location.";
  if (!f.budget || f.budget.length > 80) errors.budget = "Please enter an approximate budget.";
  if (f.start && !timelines.includes(f.start)) errors.start = "Please choose a timeline from the list.";
  if (f.message.length > 2000) errors.message = "Please keep the message under 2,000 characters.";
  return errors;
}

export const typeLabel = (value: string) => projectTypes.find((p) => p.value === value)?.label ?? value;

/** Plain-text summary used in the email and in "Send on WhatsApp". */
export function summary(f: ContactFields) {
  return [
    `Name: ${f.name}`,
    `Phone / WhatsApp: ${f.phone}`,
    `Email: ${f.email}`,
    `Project type: ${typeLabel(f.type)}`,
    `Project location: ${f.location}`,
    `Approximate budget (₹): ${f.budget}`,
    `Expected start: ${f.start || "—"}`,
    ...(f.message ? ["", f.message] : []),
  ].join("\n");
}
