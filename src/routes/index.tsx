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
        content:
          "Pass-and-play hidden-role party game with a retro terminal aesthetic. EN / ID.",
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
    <main className="min-h-screen bg-background pb-16 font-mono text-foreground">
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

        <section className="mt-10">
          <h2 className="text-lg font-bold text-accent">&gt; {t("landing.howto")}</h2>
          <p className="mt-2 text-sm text-foreground/90">{t("landing.howto.p1")}</p>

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
          <p className="mt-2 text-sm text-foreground/90">{t("landing.flow.p1")}</p>

          <h3 className="mt-6 text-sm font-bold uppercase text-primary">
            {t("landing.win")}
          </h3>
          <ul className="mt-2 space-y-1.5 text-sm text-foreground/90">
            <li>&gt; {t("landing.win.peasant")}</li>
            <li>&gt; {t("landing.win.sham")}</li>
            <li>&gt; {t("landing.win.hengker")}</li>
          </ul>
        </section>

        <section className="mt-12 border-t border-border/60 pt-8">
          <h2 className="text-lg font-bold text-accent">
            &gt; {t("landing.contact")}
          </h2>
          <div className="mt-4">
            <ContactForm />
          </div>
        </section>

        <footer className="mt-12 text-center text-xs text-muted-foreground">
          <Prompt tone="dim" className="justify-center">
            <span className="caret-blink">EOF</span>
          </Prompt>
        </footer>
      </TerminalFrame>
    </main>
  );
}
