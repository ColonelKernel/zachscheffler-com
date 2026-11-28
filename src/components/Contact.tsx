import { ArrowUpRight, FileText, Mail } from "lucide-react";

import { buttonClasses } from "@/components/ui/button";
import { cardClasses } from "@/components/ui/card";
import { CV_PDF_FILENAME, CV_PROFILE } from "@/content/cv";
import { PROFESSIONAL_PROFILES } from "@/content/profiles";
import { useFadeIn } from "@/hooks/useFadeIn";

/**
 * Contact, as three links.
 *
 * This was a form that wrote to a hosted database. That database pauses when
 * it sits idle, and on 27 November 2026 its address no longer resolved: every
 * submission failed after the visitor had already typed a message. A hiring
 * reader wants an address to paste into their own mail client anyway, so the
 * form is gone rather than repaired.
 *
 * The address is shown as text as well as linked, because a mailto link does
 * nothing on a machine with no mail client set up.
 *
 * The section keeps its id. The navbar, the footer, the hero, the case-study
 * footers and /cv all link to "#contact".
 */
const Contact = () => {
  const ref = useFadeIn();

  return (
    <section id="contact" className="section-padding bg-background" ref={ref}>
      <div className="container mx-auto max-w-2xl">
        <div className="fade-up mb-10 text-center">
          <p className="eyebrow mb-3">Contact</p>
          <h2 className="type-h1 mb-4">Get in touch</h2>
          <p className="text-muted-foreground">
            Email is the quickest way to reach me about a role or a project.
          </p>
        </div>

        <div
          className={cardClasses(
            { padding: "md" },
            "fade-up flex flex-col items-center gap-6 text-center",
          )}
        >
          <div className="flex flex-col items-center gap-3">
            <a href={`mailto:${CV_PROFILE.email}`} className={buttonClasses({ size: "lg" })}>
              <Mail size={16} aria-hidden="true" /> Email me
            </a>
            <p className="select-all text-sm text-foreground">{CV_PROFILE.email}</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm">
            <a
              href={PROFESSIONAL_PROFILES.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
            >
              LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a
              href={`/${CV_PDF_FILENAME}`}
              className="inline-flex items-center gap-1.5 font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
            >
              <FileText size={14} aria-hidden="true" /> Download CV (PDF)
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
