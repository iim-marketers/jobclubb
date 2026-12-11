import {
  EMAIL_PATTERN,
  PHONE_PATTERN,
  type FieldErrors,
} from "@/lib/sign-up-validation";

export const CONTACT_TOPICS = [
  { value: "jobs", label: "Jobs & applications" },
  { value: "membership", label: "Membership & payments" },
  { value: "hiring", label: "Hiring for my company" },
  { value: "franchise", label: "Franchise partnership" },
  { value: "other", label: "Something else" },
] as const;

export const MAX_NAME_LENGTH = 80;
export const MAX_MESSAGE_LENGTH = 2000;

export const contactTopicLabel = (value: string) =>
  CONTACT_TOPICS.find((t) => t.value === value)?.label ?? value;

export function validateContactForm(formData: FormData) {
  const read = (key: string) => String(formData.get(key) ?? "").trim();
  const values = {
    name: read("name").replace(/\s+/g, " "),
    email: read("email").toLowerCase(),
    phone: read("phone"),
    topic: read("topic"),
    message: read("message"),
  };
  const errors: FieldErrors = {};

  if (!values.name) errors.name = "Enter your name.";
  else if (values.name.length > MAX_NAME_LENGTH)
    errors.name = `Use ${MAX_NAME_LENGTH} characters or fewer.`;

  if (!EMAIL_PATTERN.test(values.email)) errors.email = "Enter a valid email address.";

  if (!PHONE_PATTERN.test(values.phone))
    errors.phone = "Enter a valid 10-digit Indian mobile number.";

  if (!CONTACT_TOPICS.some((t) => t.value === values.topic))
    errors.topic = "Choose what this is about.";

  if (!values.message) errors.message = "Tell us how we can help.";
  else if (values.message.length > MAX_MESSAGE_LENGTH)
    errors.message = `Use ${MAX_MESSAGE_LENGTH} characters or fewer.`;

  return { values, errors };
}
