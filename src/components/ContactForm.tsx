import { useState } from "react";
import { z } from "zod";
import { createServerFn } from "@tanstack/react-start";
import { TerminalButton, TerminalInput, TerminalTextarea, Prompt } from "./terminal";
import { useLang } from "@/lib/i18n";

const contactSchema = z.object({
  name: z.string().trim().min(1).max(80),
  message: z.string().trim().min(1).max(1000),
});

const sendContactMessage = createServerFn({ method: "POST" })
  .validator((input: ContactInput) => contactSchema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL;
    const fromEmail = process.env.CONTACT_FROM_EMAIL;

    if (!apiKey || !toEmail || !fromEmail) {
      throw new Error("Contact email env vars are missing");
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject: `Sir Hengker contact from ${data.name}`,
        text: `Name: ${data.name}\n\nMessage:\n${data.message}`,
      }),
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }

    return { ok: true as const };
  });

type ContactInput = z.infer<typeof contactSchema>;

export function ContactForm() {
  const { t } = useLang();
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ name?: string; message?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const schema = z.object({
    name: z.string().trim().min(1, t("contact.error.name")).max(80, t("contact.error.name.long")),
    message: z
      .string()
      .trim()
      .min(1, t("contact.error.message"))
      .max(1000, t("contact.error.message.long")),
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(null);
    setSubmitError(null);
    const result = schema.safeParse({ name, message });
    if (!result.success) {
      const fieldErrors: { name?: string; message?: string } = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as "name" | "message";
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});

    try {
      await sendContactMessage({ data: result.data });
      setSuccess(result.data.name);
      setName("");
      setMessage("");
    } catch {
      setSubmitError(t("contact.error.send"));
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <TerminalInput
        label={t("contact.name")}
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={80}
        error={errors.name}
        autoComplete="name"
        placeholder="e.g. AGENT_007"
      />
      <TerminalTextarea
        label={t("contact.message")}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        maxLength={1000}
        error={errors.message}
        rows={5}
        placeholder="..."
      />
      <p className="text-xs text-muted-foreground">&gt; {t("landing.contact.hint")}</p>
      {submitError && <Prompt tone="danger">ERROR: {submitError}</Prompt>}
      <TerminalButton type="submit" variant="primary">
        {t("contact.submit")}
      </TerminalButton>
      {success && (
        <Prompt tone="accent" blink>
          {t("contact.success")}, {success.toUpperCase()}
        </Prompt>
      )}
    </form>
  );
}
