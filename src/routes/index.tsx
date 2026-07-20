import { createFileRoute, Link } from "@tanstack/react-router";
import { TerminalFrame, Prompt, TerminalButton } from "@/components/terminal";
import { ContactForm } from "@/components/ContactForm";
import { useLang, type Lang } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sir Hengker — Terminal Party Game" },
      {
        name: "description",
        content:
          "Pass-and-play hidden-role party game with a retro terminal aesthetic. Peasants, Shams, and Sir Hengker face off in English or Bahasa Indonesia.",
      },
      { property: "og:title", content: "Sir Hengker — Terminal Party Game" },
      {
        property: "og:description",
        content: "Pass-and-play hidden-role party game with a retro terminal aesthetic. EN / ID.",
      },
    ],
  }),
  component: Landing,
});

function LangToggle() {
  const { lang, setLang } = useLang();
  const btn = (val: Lang, label: string) => (
    <button
      key={val}
      type="button"
      onClick={() => setLang(val)}
      aria-pressed={lang === val}
      className={
        "rounded border px-2 py-1 text-xs uppercase tracking-wide transition-colors " +
        (lang === val
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border/60 text-muted-foreground hover:border-primary hover:text-primary")
      }
    >
      {label}
    </button>
  );
  return (
    <div className="flex items-center gap-1.5" role="group" aria-label="Language">
      {btn("en", "EN")}
      {btn("id", "ID")}
    </div>
  );
}

function Landing() {
  const { t } = useLang();
  return (
    <main className="min-h-svh bg-background px-3 py-6 font-mono text-foreground sm:px-6 sm:py-8">
      <div className="flex min-h-[calc(100svh-3rem)] items-center sm:min-h-[calc(100svh-4rem)]">
        <TerminalFrame>
          <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 sm:flex sm:items-center sm:justify-between">
            <div className="min-w-0">
              <Prompt tone="dim" className="text-xs">
                {t("app.tagline")}
              </Prompt>
              <h1 className="mt-1 truncate text-3xl font-bold text-primary sm:text-4xl">
                {t("app.title")}
                <span className="caret-blink" aria-hidden />
              </h1>
            </div>
            <div className="shrink-0">
              <LangToggle />
            </div>
          </header>

          <div className="mt-8">
            <Link to="/play">
              <TerminalButton variant="primary" full>
                {t("landing.play")}
              </TerminalButton>
            </Link>
          </div>

          <div className="mt-8 space-y-3 sm:space-y-4">
            <details className="group rounded border border-border/60 px-4 py-3 transition-colors hover:border-primary/70 hover:bg-secondary/10">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-accent [&::-webkit-details-marker]:hidden">
                <span>&gt; {t("landing.howto")}</span>
                <span
                  className="transition-transform duration-200 ease-out group-open:rotate-180"
                  aria-hidden
                >
                  ▾
                </span>
              </summary>
              <div className="pt-4">
                <p className="text-sm text-foreground/90">{t("landing.howto.p1")}</p>

                <h3 className="mt-6 text-sm font-bold uppercase text-primary">
                  {t("landing.roles")}
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-foreground/90">
                  <li>&gt; {t("landing.role.peasant")}</li>
                  <li>&gt; {t("landing.role.sham")}</li>
                  <li>&gt; {t("landing.role.hengker")}</li>
                </ul>

                <h3 className="mt-6 text-sm font-bold uppercase text-primary">
                  {t("landing.flow")}
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-foreground/90">
                  {t("landing.flow.p1")}
                </p>

                <h3 className="mt-6 text-sm font-bold uppercase text-primary">
                  {t("landing.win")}
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-foreground/90">
                  <li>&gt; {t("landing.win.peasant")}</li>
                  <li>&gt; {t("landing.win.sham")}</li>
                  <li>&gt; {t("landing.win.hengker")}</li>
                </ul>
              </div>
            </details>

            <details className="group rounded border border-border/60 px-4 py-3 transition-colors hover:border-primary/70 hover:bg-secondary/10">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold text-accent [&::-webkit-details-marker]:hidden">
                <span>&gt; {t("landing.contact")}</span>
                <span
                  className="transition-transform duration-200 ease-out group-open:rotate-180"
                  aria-hidden
                >
                  ▾
                </span>
              </summary>
              <div className="pt-4">
                <ContactForm />
              </div>
            </details>
          </div>

          <footer className="mt-10 text-center text-xs text-muted-foreground">
            <Prompt tone="dim" className="justify-center">
              <span className="caret-blink">Azhka</span>
            </Prompt>
          </footer>
        </TerminalFrame>
      </div>
    </main>
  );
}
