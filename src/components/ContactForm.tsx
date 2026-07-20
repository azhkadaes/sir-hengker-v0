import { useState } from "react";
import { z } from "zod";
import { TerminalButton, TerminalInput, TerminalTextarea, Prompt } from "./terminal";
import { useLang } from "@/lib/i18n";

const STORAGE_KEY = "hengker.messages";

type StoredMessage = { id: string; name: string; message: string; createdAt: string };

export function ContactForm() {
  const { t } = useLang();
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ name?: string; message?: string }>({});
  const [success, setSuccess] = useState<string | null>(null);

  const schema = z.object({
    name: z
      .string()
      .trim()
      .min(1, t("contact.error.name"))
      .max(80, t("contact.error.name.long")),
    message: z
      .string()
      .trim()
      .min(1, t("contact.error.message"))
      .max(1000, t("contact.error.message.long")),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(null);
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

    const entry: StoredMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: result.data.name,
      message: result.data.message,
      createdAt: new Date().toISOString(),
    };

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const list: StoredMessage[] = raw ? JSON.parse(raw) : [];
      list.push(entry);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // storage unavailable — swallow silently
    }

    setSuccess(result.data.name);
    setName("");
    setMessage("");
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
